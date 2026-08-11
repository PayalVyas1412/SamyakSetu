from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, process_master, customer_master, return_packet, barcode, employee_master, issue_packet, company_master
from db.database import Base, engine
import models.Users
import models.process_master
import models.customer_master
import models.return_packet
import models.barcode
import models.employee_master
import models.issue_packet
import models.company_master

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Login App")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(process_master.router)
app.include_router(customer_master.router)
app.include_router(return_packet.router)
app.include_router(barcode.router)
app.include_router(employee_master.router)
app.include_router(issue_packet.router)
app.include_router(company_master.router)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Backend is running"}
