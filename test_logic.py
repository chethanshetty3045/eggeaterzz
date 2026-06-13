# -*- coding: utf-8 -*-
import unittest
import catalog

class TestLogic(unittest.TestCase):
    def test_delivery_calculations(self):
        # Under 500 subtotal gets 40 delivery
        payload = {
            "customer": {
                "name": "Chethan Shetty",
                "phone": "9380716361",
                "address": "Farm House"
            },
            "items": [{"productId": "desi-6", "quantity": 1}] # 90 INR
        }
        success, order = catalog.validate_order_payload(payload)
        self.assertTrue(success)
        self.assertEqual(order["deliveryCharge"], 40)
        self.assertEqual(order["total"], 130)

        # Over 500 subtotal gets FREE delivery
        payload_large = {
            "customer": {
                "name": "Chethan Shetty",
                "phone": "9380716361",
                "address": "Farm House"
            },
            "items": [{"productId": "desi-30", "quantity": 2}] # 430 * 2 = 860 INR
        }
        success_large, order_large = catalog.validate_order_payload(payload_large)
        self.assertTrue(success_large)
        self.assertEqual(order_large["deliveryCharge"], 0)
        self.assertEqual(order_large["total"], 860)

if __name__ == "__main__":
    unittest.main()
