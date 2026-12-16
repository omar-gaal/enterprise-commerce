# Forma Goods — isolated workspace
Use bash dev.sh to run the storefronts against synthetic data. No production access.
Do not request secrets, change networking, deploy, push or connect to Railway.
Keep packages/ui, commerce logic and product records unchanged unless separately approved.
Run node --test tests/product-price.test.mjs and relevant checks. Commit locally on a feature branch.
Only committed changes appear in the review patch. Leave integration to the developer.
