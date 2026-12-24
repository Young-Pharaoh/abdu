---
summary: A shop's stock, sales and reports in one offline desktop app that works in Spanish and in Arabic.
images:
  - src: ../../../assets/inventory-es.png
    alt: Product table in the Spanish interface, with Arabic and Spanish names, stock, cost and price
    caption: The product list in Spanish, with sample data.
  - src: ../../../assets/inventory-ar.png
    alt: The same product table in the Arabic interface, mirrored to read from right to left
    caption: The same screen in Arabic. The whole layout is mirrored, not just the text.
---
## The problem

A small family shop needed to know what was in stock, what it had sold and what it had earned. The people using it work in Spanish and in Arabic, on one computer, and shouldn't need an account or an internet connection.

## My part

I did all of it: the database, the business rules, the interface, the tests and the Windows packaging.

## How it works

It's a PySide6 desktop app over a single SQLite file. The interface calls services for inventory, sales, reports and backups, and only those services touch the database. Every product carries both an Arabic and a Spanish name, whichever language the interface is in.

## Decisions worth explaining

### Money is never a floating-point number

SQLite has no decimal type, and the usual workaround stores prices as floats, which slowly loses cents. I store each amount as a whole number of ten-thousandths and convert it to an exact decimal in Python, so totals always add up.

### Old sales don't change when prices do

Each new delivery updates a product's average cost. A sale keeps the cost it had at the moment it was completed, so last month's profit stays the same after this month's price rise.

### The preview can't be wrong

Before adding stock, the app shows what the new average cost will be. The preview and the actual update call the same function, so they can't give different answers.

### Tests use a real database

There are more than 100 automated tests. They run against temporary SQLite files instead of stand-ins, and some of them drive the real windows from creating a product through to the report.
