# -*- coding: utf-8 -*-
import os
import json
import smtplib
from email.mime.text import MIMEText
from email.header import Header

def notify_order(order):
    """
    Saves an order alert to order_alerts.log and triggers a Gmail SMTP mail
    using data/email_config.json if pre-configured with App Secrets.
    """
    # Append to log
    log_path = os.path.join(os.path.dirname(__file__), "order_alerts.log")
    
    items_summary = ", ".join([f"{item['quantity']} x {item['name']}" for item in order["items"]])
    log_line = f"[ORDER] ID: {order['id']} | Name: {order['customer']['name']} | Phone: {order['customer']['phone']} | Total: \u20b9{order['total']} | Items: {items_summary}\n"
    
    try:
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(log_line)
    except Exception as e:
        print(f"Error writing to log: {e}")

    # Email config
    config_path = os.path.join(os.path.dirname(__file__), "data", "email_config.json")
    if os.path.exists(config_path):
        try:
            with open(config_path, "r", encoding="utf-8") as f:
                config = json.load(f)
            
            user = config.get("user")
            pwd = config.get("pass")
            
            if user and pwd:
                sender = user
                recipient = "chethanshetty3054@gmail.com"
                
                items_str_list = []
                for item in order["items"]:
                    # represent as "X pack(s)"
                    items_str_list.append(f"- {item['name']}: {item['quantity']} pack(s) (\u20b9{item['price']} each)")
                items_str = "\n".join(items_str_list)
                
                body = f"""New order confirmed!

Order ID: {order['id']}
Customer Name: {order['customer']['name']}
Phone: {order['customer']['phone']}
Address: {order['customer']['address']}
Notes: {order['customer'].get('notes', 'None')}

Items Ordered:
{items_str}

Tally:
Subtotal: \u20b9{order['subtotal']}
Market Total: \u20b9{order['marketTotal']}
Savings: \u20b9{order['savings']}
Delivery Charge: \u20b9{order['deliveryCharge']}
Total To Pay (COD): \u20b9{order['total']}

Thank you, Shetty's Farm!
"""
                msg = MIMEText(body, "plain", "utf-8")
                msg["Subject"] = Header(f"🥚 New Egg Order: {order['id']} - {order['customer']['name']}", "utf-8")
                msg["From"] = sender
                msg["To"] = recipient
                
                # Gmail standard port 587 (TLS)
                server = smtplib.SMTP("smtp.gmail.com", 587)
                server.starttls()
                server.login(user, pwd)
                server.sendmail(sender, [recipient], msg.as_string())
                server.quit()
                print("Order notification email sent successfully!")
        except Exception as e:
            print(f"Error during email notification: {e}")
