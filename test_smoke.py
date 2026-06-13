# -*- coding: utf-8 -*-
import unittest
import os
import json

class TestSmoke(unittest.TestCase):
    def test_files_exist(self):
        self.assertTrue(os.path.exists("products.json"))
        self.assertTrue(os.path.exists("build_egg_eaterzzzz_ui.py"))
        self.assertTrue(os.path.exists("catalog.py"))
        self.assertTrue(os.path.exists("notify.py"))
        self.assertTrue(os.path.exists("server.py"))

    def test_products_structure(self):
        with open("products.json", "r", encoding="utf-8") as f:
            products = json.load(f)
        for prod in products:
            self.assertIn("id", prod)
            self.assertIn("name", prod)
            self.assertIn("eggs", prod)
            self.assertIn("price", prod)
            self.assertIn("mrp", prod)
            self.assertIn("type", prod)
            self.assertIn("longDesc", prod)
            self.assertIn("healthBenefits", prod)
            self.assertIn("nutrition", prod)

if __name__ == "__main__":
    unittest.main()
