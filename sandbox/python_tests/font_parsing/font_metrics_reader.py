"""
Font Metrics Reader

Extract base letter spacing and glyph metrics from font files.
This shows the underlying character widths that kerning adjusts.

Author: Razi Berg
"""

import sys
from pathlib import Path
from typing import Dict, Tuple, Optional
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen


class FontMetricsReader:
    """Read font metrics including advance widths and character dimensions."""
    
    def __init__(self, font_path: str):
        """Initialize with path to font file."""
        self.font_path = Path(font_path)
        if not self.font_path.exists():
            raise FileNotFoundError(f"Font file not found: {self.font_path}")
        
        print(f"Loading font metrics from: {self.font_path.name}")
        self.font = TTFont(self.font_path)
        self.glyph_set = self.font.getGlyphSet()
        self.units_per_em = self.font['head'].unitsPerEm
        print(f"✓ Font loaded, Units per EM: {self.units_per_em}")
    
    def get_advance_width(self, glyph_name: str) -> Optional[int]:
        """Get the advance width (base spacing) for a glyph."""
        if 'hmtx' not in self.font:
            return None
        
        hmtx = self.font['hmtx']
        if glyph_name in hmtx:
            advance_width, left_side_bearing = hmtx[glyph_name]
            return advance_width
        
        return None
    
    def get_glyph_metrics(self, glyph_name: str) -> Optional[Dict]:
        """Get comprehensive metrics for a glyph."""
        if glyph_name not in self.glyph_set:
            return None
        
        # Get horizontal metrics
        if 'hmtx' not in self.font:
            return None
            
        hmtx = self.font['hmtx']
        if glyph_name not in hmtx:
            return None
            
        advance_width, left_side_bearing = hmtx[glyph_name]
        
        # Get glyph bounds
        try:
            glyph = self.glyph_set[glyph_name]
            bounds_pen = BoundsPen(self.glyph_set)
            glyph.draw(bounds_pen)
            bounds = bounds_pen.bounds
            
            if bounds and len(bounds) == 4:
                x_min, y_min, x_max, y_max = bounds
                glyph_width = x_max - x_min
                right_side_bearing = advance_width - x_max
            else:
                # No bounds (probably a space or empty glyph)
                x_min = x_max = y_min = y_max = 0
                glyph_width = 0
                right_side_bearing = advance_width
                bounds = None
        except Exception as e:
            # If there's any error getting bounds, use defaults
            x_min = x_max = y_min = y_max = 0
            glyph_width = 0
            right_side_bearing = advance_width
            bounds = None
        
        return {
            'glyph_name': glyph_name,
            'advance_width': advance_width,
            'left_side_bearing': left_side_bearing,
            'right_side_bearing': right_side_bearing,
            'glyph_width': glyph_width,
            'bounds': bounds,
            'units_per_em': self.units_per_em
        }
    
    def print_glyph_metrics(self, glyph_name: str):
        """Print detailed metrics for a glyph."""
        metrics = self.get_glyph_metrics(glyph_name)
        
        if not metrics:
            print(f"No metrics found for glyph '{glyph_name}'")
            return
        
        print(f"METRICS FOR '{glyph_name}'")
        print("=" * 30)
        print(f"Advance Width: {metrics['advance_width']} units")
        print(f"Left Side Bearing: {metrics['left_side_bearing']} units")
        print(f"Right Side Bearing: {metrics['right_side_bearing']} units")
        print(f"Glyph Width: {metrics['glyph_width']} units")
        
        if metrics['bounds']:
            x_min, y_min, x_max, y_max = metrics['bounds']
            print(f"Bounds: ({x_min}, {y_min}) to ({x_max}, {y_max})")
        else:
            print("Bounds: No visible outline (space/empty glyph)")
        
        print(f"Units per EM: {metrics['units_per_em']}")
        
        # Convert to common measurements for context
        pt_size = 18  # Assume 18pt like our kerning data
        width_at_18pt = (metrics['advance_width'] / metrics['units_per_em']) * pt_size
        print(f"Width at {pt_size}pt: {width_at_18pt:.2f} points")
    
    def compare_glyphs(self, glyph1: str, glyph2: str):
        """Compare metrics between two glyphs."""
        print(f"COMPARING '{glyph1}' vs '{glyph2}'")
        print("=" * 40)
        
        m1 = self.get_glyph_metrics(glyph1)
        m2 = self.get_glyph_metrics(glyph2)
        
        if not m1 or not m2:
            print("Could not get metrics for one or both glyphs")
            return
        
        print(f"{'Metric':<20} {glyph1:>8} {glyph2:>8} {'Diff':>8}")
        print("-" * 50)
        
        advance_diff = m2['advance_width'] - m1['advance_width']
        print(f"{'Advance Width':<20} {m1['advance_width']:>8} {m2['advance_width']:>8} {advance_diff:>+8}")
        
        lsb_diff = m2['left_side_bearing'] - m1['left_side_bearing']
        print(f"{'Left Side Bearing':<20} {m1['left_side_bearing']:>8} {m2['left_side_bearing']:>8} {lsb_diff:>+8}")
        
        rsb_diff = m2['right_side_bearing'] - m1['right_side_bearing']
        print(f"{'Right Side Bearing':<20} {m1['right_side_bearing']:>8} {m2['right_side_bearing']:>8} {rsb_diff:>+8}")
        
        width_diff = m2['glyph_width'] - m1['glyph_width']
        print(f"{'Glyph Width':<20} {m1['glyph_width']:>8} {m2['glyph_width']:>8} {width_diff:>+8}")
    
    def show_spacing_explanation(self):
        """Explain how base spacing and kerning work together."""
        print("BASE LETTER SPACING EXPLANATION")
        print("=" * 50)
        print("Font spacing consists of:")
        print()
        print("1. ADVANCE WIDTH (base letter spacing)")
        print("   • How far the cursor moves after placing a character")
        print("   • Includes the character + side bearings")
        print("   • This is the 'default' spacing before kerning")
        print()
        print("2. SIDE BEARINGS")
        print("   • Left Side Bearing: space before the character shape")
        print("   • Right Side Bearing: space after the character shape")
        print("   • These create natural spacing around letters")
        print()
        print("3. KERNING ADJUSTMENTS")
        print("   • Positive: increase spacing between specific pairs")
        print("   • Negative: decrease spacing between specific pairs")
        print("   • Applied ON TOP OF the base advance widths")
        print()
        print("EXAMPLE:")
        print("If 'A' has advance width 1200 and 'V' has advance width 1100,")
        print("the base spacing for 'AV' would be 1200 + 1100 = 2300 units.")
        print("But kerning of A+V = -153 makes it 2300 - 153 = 2147 units.")
        print()
        print(f"In this font (units per EM = {self.units_per_em}):")
        print("• 1000 units ≈ 1 em square")
        print("• At 18pt size, 1000 units ≈ 18 points")
    
    def interactive_query(self):
        """Interactive mode for querying glyph metrics."""
        print("\n" + "=" * 50)
        print("INTERACTIVE FONT METRICS QUERY")
        print("=" * 50)
        print("Commands:")
        print("  glyph A      - Show metrics for glyph A")
        print("  compare A V  - Compare metrics between A and V")
        print("  spacing      - Explain spacing concepts")
        print("  quit         - Exit")
        print()
        
        while True:
            try:
                command = input("Enter command: ").strip()
                
                if command.lower() in ['quit', 'exit', 'q']:
                    break
                
                parts = command.split()
                if not parts:
                    continue
                
                cmd = parts[0].lower()
                
                if cmd == 'glyph' and len(parts) >= 2:
                    glyph_name = parts[1]
                    self.print_glyph_metrics(glyph_name)
                
                elif cmd == 'compare' and len(parts) >= 3:
                    glyph1, glyph2 = parts[1], parts[2]
                    self.compare_glyphs(glyph1, glyph2)
                
                elif cmd == 'spacing':
                    self.show_spacing_explanation()
                
                else:
                    print("Unknown command. Try: glyph A, compare A V, spacing, or quit")
                
                print()
                
            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"Error: {e}")


def main():
    """Main function."""
    # Find an Inter font to analyze
    font_path = Path("./assets/fonts/inter/Inter_18pt-Regular.ttf")
    
    if not font_path.exists():
        print(f"Font file not found: {font_path}")
        print("Please check the path to your Inter fonts.")
        return
    
    try:
        # Create metrics reader
        reader = FontMetricsReader(font_path)
        
        # Show some example metrics
        print("\n" + "=" * 50)
        print("FONT METRICS EXAMPLES")
        print("=" * 50)
        
        # Show metrics for some common letters
        for glyph in ['A', 'V', 'T', 'space']:
            try:
                reader.print_glyph_metrics(glyph)
                print()
            except Exception as e:
                print(f"Error getting metrics for '{glyph}': {e}")
                print()
        
        # Show comparison
        try:
            reader.compare_glyphs('A', 'V')
            print()
        except Exception as e:
            print(f"Error comparing glyphs: {e}")
            print()
        
        # Start interactive mode
        reader.interactive_query()
        
    except Exception as e:
        print(f"Error loading font: {e}")
        print("Make sure fontTools is installed: pip install fonttools")


if __name__ == "__main__":
    main()
