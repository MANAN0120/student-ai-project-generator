from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import razorpay
from app import schemas
from app.database import get_db
from app.models import Project, Payment, User
from app.api import deps
from app.core.config import settings

router = APIRouter()

client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

@router.post("/create-order", response_model=schemas.OrderOut)
def create_order(
    order_in: schemas.OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    project = db.query(Project).filter(Project.id == order_in.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if not project.is_locked:
        raise HTTPException(status_code=400, detail="Project is already unlocked")
        
    amount = 9900 # ₹99.00 in paise
    data = { "amount": amount, "currency": "INR", "receipt": f"order_rcptid_{project.id}" }
    
    try:
        # For mock/dev without real keys, create a fake order
        if not settings.RAZORPAY_KEY_ID:
            order = {"id": f"order_fake_{project.id}", "amount": amount, "currency": "INR"}
        else:
            order = client.order.create(data=data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    payment_record = Payment(
        razorpay_order_id=order['id'],
        amount=amount,
        status="created",
        user_id=current_user.id,
        project_id=project.id
    )
    db.add(payment_record)
    db.commit()
    
    return {
        "order_id": order['id'],
        "amount": amount,
        "key_id": settings.RAZORPAY_KEY_ID
    }

@router.post("/webhook")
async def webhook(request: Request, db: Session = Depends(get_db)):
    # Verify signature logic would go here
    # For now, we simulate success
    payload = await request.json()
    
    # In real app: verify signature using hmac
    
    # Process payment
    # This is simplified. In reality, Razorpay sends form-encoded data or specific JSON structure.
    # We will assume a simple internal call for dev purposes, or just a direct unlock endpoint for verifying flow.
    # To make user flow easy, let's also add an endpoint to manually simulate "success" from frontend if in dev mode.
    return {"status": "ok"}

@router.post("/verify-payment")
def verify_payment_manual(
    payment_id: str, 
    order_id: str, 
    signature: str,
    db: Session = Depends(get_db)
):
    # Verify signature
    # client.utility.verify_payment_signature({...})
    
    # On success:
    payment = db.query(Payment).filter(Payment.razorpay_order_id == order_id).first()
    if payment:
        payment.status = "success"
        payment.razorpay_payment_id = payment_id
        
        # Unlock project
        project = db.query(Project).filter(Project.id == payment.project_id).first()
        if project:
            project.is_locked = False
        
        db.commit()
        return {"status": "success"}
        
    raise HTTPException(status_code=404, detail="Order not found")
