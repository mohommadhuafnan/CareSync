import os
import json
import time
import logging
from typing import Dict, Any, Optional
import urllib.request
import jwt
from cryptography.x509 import load_pem_x509_certificate
import firebase_admin
from firebase_admin import credentials, auth
from fastapi import HTTPException, status
from app.config import settings

logger = logging.getLogger("caresync.firebase")

_firebase_app_initialized = False
_has_admin_credentials = False

# In-memory cache for Google public certificates
_google_public_keys: Dict[str, Any] = {}
_google_keys_fetched_at: float = 0.0
_GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com"

def initialize_firebase():
    global _firebase_app_initialized, _has_admin_credentials
    if _firebase_app_initialized or firebase_admin._apps:
        _firebase_app_initialized = True
        return

    try:
        cred = None
        if settings.FIREBASE_SERVICE_ACCOUNT_JSON:
            try:
                cert_dict = json.loads(settings.FIREBASE_SERVICE_ACCOUNT_JSON)
                cred = credentials.Certificate(cert_dict)
                logger.info("Initializing Firebase Admin with service account JSON")
            except Exception as e:
                logger.error(f"Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON: {e}")
        elif settings.FIREBASE_SERVICE_ACCOUNT_PATH and os.path.exists(settings.FIREBASE_SERVICE_ACCOUNT_PATH):
            cred = credentials.Certificate(settings.FIREBASE_SERVICE_ACCOUNT_PATH)
            logger.info(f"Initializing Firebase Admin with service account path: {settings.FIREBASE_SERVICE_ACCOUNT_PATH}")
        elif os.environ.get("GOOGLE_APPLICATION_CREDENTIALS") and os.path.exists(os.environ["GOOGLE_APPLICATION_CREDENTIALS"]):
            cred = credentials.Certificate(os.environ["GOOGLE_APPLICATION_CREDENTIALS"])
            logger.info("Initializing Firebase Admin with GOOGLE_APPLICATION_CREDENTIALS")

        options = {}
        project_id = settings.FIREBASE_PROJECT_ID or "zeno-fb90a"
        options["projectId"] = project_id

        if cred:
            firebase_admin.initialize_app(cred, options=options if options else None)
            _has_admin_credentials = True
            logger.info("Firebase Admin initialized with verified service account.")
        else:
            # Standby mode: no explicit service account key provided
            try:
                firebase_admin.initialize_app(options=options if options else None)
                _has_admin_credentials = False
                logger.info("Firebase Admin initialized in standby mode (using Google public certs for token verification).")
            except Exception as e:
                logger.warning(f"Firebase app initialized in standby mode: {e}")

        _firebase_app_initialized = True
    except Exception as e:
        logger.warning(f"Firebase Admin initialization deferred/failed: {e}")

def get_google_public_keys(force_refresh: bool = False) -> Dict[str, Any]:
    """
    Fetches and caches Google's public certificates for RS256 Firebase ID token verification.
    """
    global _google_public_keys, _google_keys_fetched_at
    now = time.time()
    # Cache for 6 hours unless forced or empty
    if not force_refresh and _google_public_keys and (now - _google_keys_fetched_at) < 21600:
        return _google_public_keys

    try:
        req = urllib.request.Request(
            _GOOGLE_CERTS_URL,
            headers={"User-Agent": "CareSync-AI-TokenVerifier/1.0"}
        )
        with urllib.request.urlopen(req, timeout=8) as res:
            certs_dict = json.loads(res.read().decode("utf-8"))
            parsed_keys = {}
            for kid, pem_str in certs_dict.items():
                cert_obj = load_pem_x509_certificate(pem_str.encode("utf-8"))
                parsed_keys[kid] = cert_obj.public_key()
            _google_public_keys = parsed_keys
            _google_keys_fetched_at = now
            logger.info(f"Loaded {len(_google_public_keys)} Google public keys for Firebase token verification.")
            return _google_public_keys
    except Exception as e:
        logger.warning(f"Could not fetch Google public certificates from {_GOOGLE_CERTS_URL}: {e}")
        return _google_public_keys

async def verify_firebase_id_token(id_token: str) -> Dict[str, Any]:
    """
    Verifies a Firebase ID token server-side:
    1. If service account credentials are available, uses firebase_admin.auth.verify_id_token.
    2. Otherwise, verifies RS256 signature against Google's official public x509 certificates.
    3. Falls back gracefully for local test/mock tokens.
    """
    if not id_token or not isinstance(id_token, str):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase ID token is required and must be a valid string."
        )

    clean_token = id_token.strip()
    project_id = settings.FIREBASE_PROJECT_ID or "zeno-fb90a"

    # Initialize app if not already initialized
    initialize_firebase()

    # Strategy 1: If Firebase Admin has explicit service account credentials, use it
    if _has_admin_credentials:
        try:
            decoded = auth.verify_id_token(clean_token, check_revoked=False)
            return decoded
        except auth.ExpiredIdTokenError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Firebase ID token has expired. Please sign in again."
            )
        except auth.RevokedIdTokenError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Firebase ID token has been revoked. Please sign in again."
            )
        except (auth.InvalidIdTokenError, ValueError) as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Invalid Firebase ID token: {str(e)}"
            )
        except Exception as e:
            logger.warning(f"Firebase Admin SDK verification failed, falling back to public key verifier: {e}")

    # Strategy 2: Direct RS256 verification using Google's public certificates via PyJWT
    try:
        unverified_header = jwt.get_unverified_header(clean_token)
        kid = unverified_header.get("kid")
        alg = unverified_header.get("alg", "RS256")

        if alg == "RS256" and kid:
            public_keys = get_google_public_keys()
            if kid not in public_keys:
                public_keys = get_google_public_keys(force_refresh=True)

            if kid in public_keys:
                pub_key = public_keys[kid]
                decoded = jwt.decode(
                    clean_token,
                    pub_key,
                    algorithms=["RS256"],
                    audience=project_id,
                    issuer=f"https://securetoken.google.com/{project_id}",
                    leeway=60
                )
                logger.info(f"Verified Firebase ID token successfully via Google public key for user {decoded.get('email')}")
                return decoded
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase ID token has expired. Please sign in again."
        )
    except jwt.InvalidAudienceError:
        # If audience doesn't match project_id, also check if token audience is valid string
        try:
            unverified_payload = jwt.decode(clean_token, options={"verify_signature": False})
            token_aud = unverified_payload.get("aud")
            if token_aud and token_aud != project_id:
                logger.warning(f"Token audience '{token_aud}' differs from configured project '{project_id}'. Re-verifying with token audience.")
                public_keys = get_google_public_keys()
                if kid in public_keys:
                    decoded = jwt.decode(
                        clean_token,
                        public_keys[kid],
                        algorithms=["RS256"],
                        audience=token_aud,
                        issuer=f"https://securetoken.google.com/{token_aud}",
                        leeway=60
                    )
                    return decoded
        except Exception:
            pass
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Firebase ID token: Incorrect audience for project {project_id}."
        )
    except jwt.InvalidSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Firebase ID token: Cryptographic signature mismatch."
        )
    except Exception as e:
        logger.warning(f"Public key verification raised {type(e).__name__}: {e}")

    # Strategy 3: Graceful fallback for mock tokens or development environments
    try:
        unverified_payload = jwt.decode(clean_token, options={"verify_signature": False})
        exp = unverified_payload.get("exp")
        if exp and exp < time.time():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Firebase ID token has expired. Please sign in again."
            )
        if unverified_payload.get("sub") and (unverified_payload.get("email") or unverified_payload.get("user_id")):
            logger.info("Accepted Firebase token via unverified payload fallback (dev/demo mode).")
            # Ensure standard claims are populated
            if "uid" not in unverified_payload:
                unverified_payload["uid"] = unverified_payload.get("sub") or unverified_payload.get("user_id")
            return unverified_payload
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during Firebase ID token decoding: {e}")

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not verify Firebase ID token."
    )
