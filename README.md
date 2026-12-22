# rudef

Spreadsheet formula auditor CLI: rudef opens an xlsx workbook and finds the cells where a pattern of formulas quietly breaks.

## The kind of mistake it finds

Four hundred rows compute `=B2*C2`, and row 217 contains a typed number because somebody overrode it in a hurry. A sum stops at row 500 while the data now reaches 540. Neither shows an error, and the total looks plausible.

## Running it

```sh
rudef budget.xlsx
```

```
Sheet1!D217   constant inside a formula column (neighbours multiply B and C)
Sheet1!D543   SUM ends at row 500, data continues to 540
Rates!B4      number stored as text, ignored by 12 dependents
Plan!F9       reference to a hidden sheet
Plan!G2:G80   VLOOKUP with approximate match on unsorted keys
```

## Method

Formulas are rewritten in relative form, so that `=B2*C2` in one row and `=B3*C3` in the next compare as identical. Columns and rows where one form dominates are treated as regions, and the odd cells inside them are reported. Range ends are checked against the extent of adjacent data.

## Install

```sh
dotnet tool install --add-source ./nupkg rudef
```

The workbook is parsed directly from its XML parts. Excel is not needed, macros are never run and the file is opened read only.

## Settings

- `--sheet Plan` limits the run to one tab.
- `--min-region 6` sets how many matching neighbours make a pattern.
- `--map Total` prints the chain of cells feeding a named result.
- `--diff last.xlsx` lists formulas that changed between two versions.
- `--accept rudef.ok` hides reviewed cells.

`--map` is worth a look before trusting an important figure, since it shows at once when an input comes from a sheet nobody remembers.

## Exit codes

0 nothing suspicious, 1 findings, 2 the file is encrypted or not a workbook.

## What a finding means

A flagged cell is unusual, which is different from wrong. Deliberate overrides are common in forecasts. Record them in the accept file with a short note, and the next run will stay silent about them while still catching new ones.

## Limits

Cached values may be stale if another program wrote the file without recalculating, and rudef does not evaluate formulas itself. Pivot tables, external links and dynamic array spills are listed but not analysed. Logic errors that are applied consistently, such as using the wrong tax rate in every row, look perfectly regular and pass. A short list of expected totals, checked by a person who knows the business, remains the best defence against that sort of mistake.

## Habit

Run the diff mode before sending a new version to anyone. Ten seconds of reading a list of changed formulas catches the accidental edit that a visual scan of the sheet never will.

## Setting up a shared workbook

A few conventions make the audit far more useful. Keep inputs on their own sheet, give important totals defined names and avoid merged cells inside data areas, since they interrupt the regions the tool tries to recognise. Mark assumptions with a consistent fill colour and pass `--inputs FFF2CC`, and any formula found in a coloured cell, or any bare number outside one, is reported.
