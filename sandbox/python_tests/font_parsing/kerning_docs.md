# Font Parsing Tools Guide

Quick reference for extracting and analyzing Inter font kerning and metrics data.

## 🚀 Quick Start

### 1. Extract Kerning Data

```powershell
cd sandbox/python_tests/font_parsing
python run_extractor.py
```

Choose option `1` for a single font or `2` for all variants.

### 2. Read Kerning Data

```powershell
python kerning_reader.py
```

## 📁 Tools Overview

| Tool                     | Purpose                                  | Status        |
| ------------------------ | ---------------------------------------- | ------------- |
| `run_extractor.py`       | Extract kerning pairs from Inter fonts   | ✅ Working    |
| `kerning_reader.py`      | Query and analyze extracted kerning data | ✅ Working    |
| `font_metrics_reader.py` | Advanced metrics with glyph bounds       | ❌ Has issues |

## 🎯 Common Queries

### Find Kerning Between Letters

```
python kerning_reader.py
> pair A V
# Result: 'A' + 'V' = -153 units (letters move closer)
```

### Search Kerning Patterns

```
python kerning_reader.py
> search A
# Shows all kerning pairs containing the letter A
```

## 📊 Understanding the Numbers

- **Kerning values**: Adjustments to default letter spacing

  - Negative = letters move closer (tighter)
  - Positive = letters move apart (looser)
  - Zero = no adjustment

- **Advance widths**: Base letter spacing before kerning
  - How far the cursor moves after each character
  - Measured in font units (Inter uses 2048 units per EM)

## 🔍 Example Analysis

For **A + V** in Inter 18pt Regular:

1. **Base spacing**: A width (1366) + V width (1294) = 2660 units
2. **Kerning adjustment**: -153 units
3. **Final spacing**: 2660 - 153 = 2507 units
4. **At 18pt size**: ~22.0 points total width

## 📂 Output Files

Extracted data saved in `temp_font_work/`:

- `inter_18pt_regular_kern.txt` - Kerning pairs for 18pt Regular
- `inter_24pt_bold_kern.txt` - Kerning pairs for 24pt Bold
- etc.

## 💡 Tips

- **Interactive mode**: All tools have interactive commands - just run them and follow prompts
- **Font requirements**: Uses Inter fonts from `assets/fonts/inter/`
- **Dependencies**: Requires `fonttools` (auto-installed by extractor)
- **Units**: All measurements in font units (2048 = 1 EM for Inter)

## ⚠️ Known Issues

- `font_metrics_reader.py` currently has glyph bounds calculation errors
- For font metrics analysis, you'll need to use other tools or fix the bounds calculation issue
