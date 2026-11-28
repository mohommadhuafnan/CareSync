import asyncio
import sys
sys.path.insert(0, "backend")
from app.database import connect_to_mongo, get_database, close_mongo_connection

async def main():
    await connect_to_mongo()
    db = get_database()
    sess = await db["booking_sessions"].find_one(sort=[("_id", -1)])
    print("SESSION:", sess)
    msgs = await db["conversations"].find(sort=[("_id", -1)]).to_list(10)
    print("\nRECENT CONVERSATION TURNS:")
    for m in reversed(msgs):
        print(f"User: {m.get('user_message')}")
        print(f"AI:   {m.get('assistant_reply')}\n")
    acts = await db["pending_actions"].find().to_list(10)
    print("\nPENDING ACTIONS:")
    for a in acts:
        print(a)
    await close_mongo_connection()

if __name__ == "__main__":
    asyncio.run(main())
