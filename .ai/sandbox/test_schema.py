"""Check the homepage uSync baseline without CMS access or credentials."""
import json
from pathlib import Path
import unittest
from uuid import UUID
import xml.etree.ElementTree as ET

ROOT = Path(__file__).parent / "schema" / "uSync" / "v17"


class PageSchema(unittest.TestCase):
    def setUp(self):
        files = sorted(ROOT.rglob("*.config"))
        self.assertEqual(len(files), 17)
        self.types = {}
        for file in files:
            node = ET.parse(file).getroot()
            self.assertIn(node.tag, ("ContentType", "DataType"))
            self.types[node.attrib["Alias"]] = node
        self.assertEqual(set(self.types), {
            "homePage", "heroBlock", "productListingBlock", "Page Blocks",
            "benefitsBlock", "faqBlock", "imageTextBlock", "ctaBlock",
            "faqItem", "benefitItem", "Benefit Items", "FAQ Items",
            "Benefit Icons", "Image Position", "colourShade", "colourStudioBlock", "Colour Shades",
        })

    def test_block_list(self):
        page = self.types["homePage"]
        self.assertEqual(page.findtext("Info/AllowAtRoot").lower(), "true")
        self.assertEqual(page.findtext("Info/IsElement"), "false")
        prop, = page.findall("GenericProperties/GenericProperty")
        self.assertEqual(prop.findtext("Alias"), "pageBlocks")
        editor = self.types["Page Blocks"]
        self.assertEqual(editor.tag, "DataType")
        self.assertEqual(prop.findtext("Definition"), editor.attrib["Key"])
        self.assertEqual(editor.findtext("Info/EditorAlias"), "Umbraco.BlockList")
        blocks = json.loads(editor.findtext("Config"))["blocks"]
        self.assertCountEqual([b["contentElementTypeKey"] for b in blocks],
                              [self.types[a].attrib["Key"] for a in ("heroBlock", "productListingBlock", "benefitsBlock", "faqBlock", "imageTextBlock", "ctaBlock", "colourStudioBlock")])

    def test_nested_blocks(self):
        for parent, field, editor, child, limit in [
            ("colourStudioBlock", "shades", "Colour Shades", "colourShade", 12),
            ("benefitsBlock", "benefits", "Benefit Items", "benefitItem", 4),
            ("faqBlock", "questions", "FAQ Items", "faqItem", 12),
        ]:
            prop = self.types[parent].find(f"GenericProperties/GenericProperty[Alias='{field}']")
            self.assertEqual(prop.findtext("Definition"), self.types[editor].get("Key"))
            config = json.loads(self.types[editor].findtext("Config"))
            self.assertEqual(config["validationLimit"], {"min": 1, "max": limit})
            self.assertEqual([b["contentElementTypeKey"] for b in config["blocks"]],
                             [self.types[child].get("Key")])
            self.assertEqual(self.types[child].findtext("Info/IsElement"), "true")

    def test_fields(self):
        for alias, expected in {
            "colourShade": [("heading", "TextBox", "true"), ("hexCode", "TextBox", "true"),
                            ("description", "TextArea", "true")],
            "colourStudioBlock": [("eyebrow", "TextBox", "true"), ("heading", "TextBox", "true"),
                                  ("shades", "BlockList", "true"), ("description", "TextArea", "true")],
            "heroBlock": [("heading", "TextBox", "true"), ("description", "TextArea", "false"),
                          ("heroImage", "MediaPicker3", "true"), ("ctaText", "TextBox", "false"),
                          ("ctaLink", "MultiUrlPicker", "false")],
            "productListingBlock": [("heading", "TextBox", "false")],
        }.items():
            node = self.types[alias]
            self.assertEqual(node.findtext("Info/IsElement"), "true")
            fields = sorted(node.findall("GenericProperties/GenericProperty"),
                            key=lambda p: int(p.findtext("SortOrder")))
            self.assertEqual([(p.findtext("Alias"), p.findtext("Type"), p.findtext("Mandatory"))
                              for p in fields], [(a, "Umbraco." + t, m) for a, t, m in expected])

    def test_colour_code(self):
        field = self.types["colourShade"].find("GenericProperties/GenericProperty[Alias='hexCode']")
        self.assertEqual(field.findtext("Validation"), "^#[0-9A-Fa-f]{6}$")

    def test_unique_keys(self):
        keys = [UUID(t.attrib["Key"]) for t in self.types.values()]
        keys.extend(UUID(p.findtext("Key")) for t in self.types.values()
                    for p in t.findall("GenericProperties/GenericProperty"))
        self.assertEqual(len(keys), len(set(keys)))


if __name__ == "__main__":
    unittest.main()
