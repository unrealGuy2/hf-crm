from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from contextlib import asynccontextmanager
from typing import List

# Import our database tools and the Lead model
from app.database import create_db_and_tables, engine
from app.models import Lead

# 1. Start the DB when the app starts
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

app = FastAPI(lifespan=lifespan, title="H.F Automations CRM")

# 2. CORS - ALLOW EVERYTHING FOR CLOUD DEPLOYMENT
# We use ["*"] to ensure your Vercel frontend can talk to this Render backend without blocking.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # <--- Allows Vercel, Localhost, Mobile, everything.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Dependency: Get a connection to the database
def get_session():
    with Session(engine) as session:
        yield session

@app.get("/")
def read_root():
    return {"message": "CRM Backend is Online", "system": "H.F Automations"}

# --- ENDPOINTS ---

# Create a Lead (POST)
@app.post("/leads/", response_model=Lead)
def create_lead(lead: Lead, session: Session = Depends(get_session)):
    session.add(lead)
    session.commit()
    session.refresh(lead)
    return lead

# Get All Leads (GET)
@app.get("/leads/", response_model=List[Lead])
def read_leads(session: Session = Depends(get_session)):
    leads = session.exec(select(Lead)).all()
    return leads

# Update a Lead (PATCH)
@app.patch("/leads/{lead_id}", response_model=Lead)
def update_lead(lead_id: int, lead_data: Lead, session: Session = Depends(get_session)):
    db_lead = session.get(Lead, lead_id)
    if not db_lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Update only the fields that were sent
    if lead_data.name:
        db_lead.name = lead_data.name
    if lead_data.company:
        db_lead.company = lead_data.company
    if lead_data.email:
        db_lead.email = lead_data.email
    if lead_data.status:
        db_lead.status = lead_data.status
    if lead_data.notes:
        db_lead.notes = lead_data.notes
    # Update the money field if sent
    if lead_data.estimated_value is not None:
        db_lead.estimated_value = lead_data.estimated_value
    
    session.add(db_lead)
    session.commit()
    session.refresh(db_lead)
    return db_lead

# Delete a Lead (DELETE)
@app.delete("/leads/{lead_id}")
def delete_lead(lead_id: int, session: Session = Depends(get_session)):
    lead = session.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    session.delete(lead)
    session.commit()
    return {"message": "Lead deleted successfully"}