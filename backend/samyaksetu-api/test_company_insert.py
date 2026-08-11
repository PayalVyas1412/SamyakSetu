from db.database import SessionLocal
from schemas.company_master import CreateCompanyRequest, UpdateCompanyRequest
from services.company_master_service import company_master_service

db = SessionLocal()
try:
    payload = CreateCompanyRequest(
        companyName="Test Company",
        shortName="TC",
        companyType="Vendor",
        GSTno="22AAAAA0000A1Z5",
        email="test@company.com",
        website="https://test.company.com",
        Address="123 Test Street",
        postalcode=123456
    )
    res = company_master_service.create(db, payload)
    print("SUCCESS INSERT ID:", res.ID)
    
    # Update test
    update_payload = UpdateCompanyRequest(companyName="Test Company Updated")
    res_update = company_master_service.update(db, res.ID, update_payload)
    print("SUCCESS UPDATE:", res_update.companyName)

    # Delete test
    company_master_service.delete(db, res.ID)
    print("SUCCESS DELETE TEST RECORD")
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
