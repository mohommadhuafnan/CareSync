import asyncio
from app.database import connect_to_mongo, get_appointments_collection

async def backfill():
    await connect_to_mongo()
    col = get_appointments_collection()
    updated_count = 0
    async for a in col.find({}):
        updates = {}
        if not a.get('doctor_id') and a.get('doctor') and a['doctor'].get('id'):
            updates['doctor_id'] = a['doctor']['id']
        if not a.get('hospital_id') and a.get('hospital') and a['hospital'].get('id'):
            updates['hospital_id'] = a['hospital']['id']
        if updates:
            await col.update_one({'_id': a['_id']}, {'$set': updates})
            updated_count += 1
    print(f"Backfill complete: {updated_count} appointments updated.")

if __name__ == "__main__":
    asyncio.run(backfill())
