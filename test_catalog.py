# -*- coding: utf-8 -*-
import unittest
import catalog

class TestCatalog(unittest.TestCase):
    def test_load_products(self):
        prods = catalog.load_products()
        self.assertTrue(len(prods) > 0, "Products should not be empty")
        ids = [p["id"] for p in prods]
        self.assertIn("kadaknath-6", ids)
        self.assertIn("desi-6", ids)
        self.assertIn("desi-12", ids)
        self.assertIn("desi-30", ids)

    def test_invalid_phone(self):
        payload = {
            "customer": {
                "name": "Chethan",
                "phone": "9876543", # short
                "address": "Shetty Farm"
            },
            "items": [{"productId": "desi-6", "quantity": 1}]
        }
        success, err = catalog.validate_order_payload(payload)
        self.assertFalse(success)
        self.assertIn("Phone must be a valid 10-digit number", err)

    def test_valid_payload(self):
        payload = {
            "customer": {
                "name": "Chethan",
                "phone": "9380716361",
                "address": "Shetty Farm",
                "notes": "Fast please"
            },
            "items": [{"productId": "desi-6", "quantity": 2}]
        }
        success, order = catalog.validate_order_payload(payload)
        self.assertTrue(success)
        self.assertEqual(order["subtotal"], 180) # 90 * 2
        self.assertEqual(order["deliveryCharge"], 40)
        self.assertEqual(order["total"], 220)
        self.assertEqual(order["savings"], 50) # (115-90) * 2 = 50

if __name__ == "__main__":
    unittest.main()
