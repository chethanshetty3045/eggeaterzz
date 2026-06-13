# -*- coding: utf-8 -*-
import json
import os

def load_products():
    path = os.path.join(os.path.dirname(__file__), "products.json")
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def validate_order_payload(payload):
    """
    Validates the order payload. Recalculates subtotal, deliveryCharge,
    marketTotal, savings, and total to confirm no tampering has occurred.
    
    Payload format:
    {
        "customer": {
            "name": str,
            "phone": str (10 digits),
            "address": str,
            "notes": str (optional)
        },
        "items": [
            {"productId": str, "quantity": int}
        ]
    }
    """
    products = load_products()
    products_by_id = {p["id"]: p for p in products}

    customer = payload.get("customer")
    if not customer:
        return False, "Customer information is missing."

    name = customer.get("name", "").strip()
    phone = str(customer.get("phone", "")).replace(" ", "")
    address = customer.get("address", "").strip()

    if not name:
        return False, "Customer name is empty."
    if len(phone) != 10 or not phone.isdigit():
        return False, "Phone must be a valid 10-digit number."
    if not address:
        return False, "Address is empty."

    items = payload.get("items")
    if not items or not isinstance(items, list):
        return False, "Order items list is empty or invalid."

    subtotal = 0
    market_total = 0
    validated_items = []

    for item in items:
        p_id = item.get("productId")
        qty = item.get("quantity")
        
        if not p_id or qty is None:
            return False, "Item is missing required productId or quantity key."

        try:
            qty = int(qty)
        except ValueError:
            return False, f"Quantity must be an integer."

        if qty <= 0:
            return False, "Quantity must be greater than zero."

        prod = products_by_id.get(p_id)
        if not prod:
            return False, f"Product ID {p_id} not found in the catalog."

        item_subtotal = prod["price"] * qty
        item_market_total = prod["mrp"] * qty
        subtotal += item_subtotal
        market_total += item_market_total

        validated_items.append({
            "productId": prod["id"],
            "name": prod["name"],
            "eggs": prod["eggs"],
            "price": prod["price"],
            "mrp": prod["mrp"],
            "quantity": qty,
            "subtotal": item_subtotal
        })

    delivery_charge = 0 if subtotal >= 500 else 40
    total = subtotal + delivery_charge
    savings = market_total - subtotal

    order_details = {
        "status": "confirmed",
        "customer": {
            "name": name,
            "phone": phone,
            "address": address,
            "notes": customer.get("notes", "").strip()
        },
        "items": validated_items,
        "subtotal": subtotal,
        "deliveryCharge": delivery_charge,
        "marketTotal": market_total,
        "savings": savings,
        "total": total
    }

    return True, order_details
