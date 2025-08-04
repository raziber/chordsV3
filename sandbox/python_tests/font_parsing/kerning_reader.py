"""
Kerning Data Reader

Simple tool to read and query kerning data from extracted Inter font files.

Author: Razi Berg
"""

from pathlib import Path
from typing import Dict, Tuple, Optional


class KerningReader:
    """Read and query kerning data from extracted font files."""
    
    def __init__(self, kerning_file: str):
        """Initialize with path to kerning file."""
        self.kerning_file = Path(kerning_file)
        self.kerning_data = {}
        self.load_kerning_data()
    
    def load_kerning_data(self):
        """Load kerning pairs from file into memory."""
        if not self.kerning_file.exists():
            raise FileNotFoundError(f"Kerning file not found: {self.kerning_file}")
        
        print(f"Loading kerning data from: {self.kerning_file.name}")
        
        with open(self.kerning_file, 'r', encoding='utf-8') as f:
            for line_num, line in enumerate(f, 1):
                line = line.strip()
                if not line or line.startswith('#'):
                    continue
                
                parts = line.split()
                if len(parts) >= 3:
                    glyph1, glyph2 = parts[0], parts[1]
                    try:
                        adjustment = int(parts[2])
                        self.kerning_data[(glyph1, glyph2)] = adjustment
                    except ValueError:
                        print(f"Warning: Invalid kerning value on line {line_num}: {line}")
        
        print(f"✓ Loaded {len(self.kerning_data)} kerning pairs")
    
    def get_kerning(self, glyph1: str, glyph2: str) -> Optional[int]:
        """Get kerning adjustment between two glyphs."""
        return self.kerning_data.get((glyph1, glyph2))
    
    def search_pairs(self, pattern: str) -> Dict[Tuple[str, str], int]:
        """Search for kerning pairs containing a pattern."""
        results = {}
        pattern_lower = pattern.lower()
        
        for (glyph1, glyph2), adjustment in self.kerning_data.items():
            if (pattern_lower in glyph1.lower() or 
                pattern_lower in glyph2.lower()):
                results[(glyph1, glyph2)] = adjustment
        
        return results
    
    def get_glyph_pairs(self, glyph: str, as_first: bool = True, as_second: bool = True) -> Dict[Tuple[str, str], int]:
        """Get all pairs where a glyph appears as first or second character."""
        results = {}
        
        for (glyph1, glyph2), adjustment in self.kerning_data.items():
            if (as_first and glyph1 == glyph) or (as_second and glyph2 == glyph):
                results[(glyph1, glyph2)] = adjustment
        
        return results
    
    def get_stats(self) -> Dict[str, int]:
        """Get statistics about the kerning data."""
        values = list(self.kerning_data.values())
        
        return {
            'total_pairs': len(values),
            'min_adjustment': min(values) if values else 0,
            'max_adjustment': max(values) if values else 0,
            'positive_pairs': len([v for v in values if v > 0]),
            'negative_pairs': len([v for v in values if v < 0]),
            'zero_pairs': len([v for v in values if v == 0])
        }
    
    def print_pair_info(self, glyph1: str, glyph2: str):
        """Print detailed information about a specific glyph pair."""
        adjustment = self.get_kerning(glyph1, glyph2)
        
        if adjustment is not None:
            direction = "closer" if adjustment < 0 else "farther apart" if adjustment > 0 else "no change"
            print(f"'{glyph1}' + '{glyph2}' = {adjustment} units")
            print(f"Effect: Letters are moved {abs(adjustment)} units {direction}")
            
            if adjustment < 0:
                print("(Negative = tighter spacing, letters move closer)")
            elif adjustment > 0:
                print("(Positive = looser spacing, letters move apart)")
            else:
                print("(Zero = no kerning adjustment, but explicitly defined)")
        else:
            print(f"No kerning data found for '{glyph1}' + '{glyph2}'")
            print("Default: 0 units (no kerning adjustment)")
            print("(When no kerning pair is defined, the default spacing is used)")
    
    def explain_defaults(self):
        """Explain kerning defaults and font metrics."""
        print("KERNING DEFAULTS EXPLANATION")
        print("=" * 40)
        print("• Default kerning adjustment: 0 units")
        print("• This means no change to the font's base letter spacing")
        print("• Only glyph pairs that need adjustment are stored in the kerning table")
        print("• Most letter combinations use the default spacing")
        print()
        
        stats = self.get_stats()
        zero_pairs = stats['zero_pairs']
        total_pairs = stats['total_pairs']
        
        print(f"In this font:")
        print(f"• {zero_pairs:,} pairs are explicitly set to 0 units")
        print(f"• {total_pairs:,} total pairs are defined (out of thousands of possible combinations)")
        print(f"• All undefined pairs default to 0 units")
        print()
        
        print("Examples of explicit zero kerning:")
        zero_examples = [(pair, adj) for pair, adj in self.kerning_data.items() if adj == 0]
        for i, ((g1, g2), adj) in enumerate(zero_examples[:5]):
            print(f"  {g1} + {g2} = {adj}")
        if len(zero_examples) > 5:
            print(f"  ... and {len(zero_examples) - 5} more explicit zeros")
        
        print("\nNote: Explicit zeros might be used to override kerning classes or")
        print("to ensure specific pairs maintain default spacing even when similar")
        print("pairs have adjustments.")
    
    def interactive_query(self):
        """Interactive mode for querying kerning pairs."""
        print("\n" + "=" * 50)
        print("INTERACTIVE KERNING QUERY")
        print("=" * 50)
        print("Commands:")
        print("  pair A V    - Get kerning between A and V")
        print("  search A    - Find all pairs containing A")
        print("  stats       - Show kerning statistics")
        print("  defaults    - Explain kerning defaults")
        print("  quit        - Exit")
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
                
                if cmd == 'pair' and len(parts) >= 3:
                    glyph1, glyph2 = parts[1], parts[2]
                    self.print_pair_info(glyph1, glyph2)
                
                elif cmd == 'search' and len(parts) >= 2:
                    pattern = parts[1]
                    results = self.search_pairs(pattern)
                    
                    if results:
                        print(f"Found {len(results)} pairs containing '{pattern}':")
                        # Show first 10 results
                        for i, ((g1, g2), adj) in enumerate(sorted(results.items())):
                            if i < 10:
                                print(f"  {g1} + {g2} = {adj}")
                            else:
                                print(f"  ... and {len(results) - 10} more")
                                break
                    else:
                        print(f"No pairs found containing '{pattern}'")
                
                elif cmd == 'stats':
                    stats = self.get_stats()
                    print("Kerning Statistics:")
                    for key, value in stats.items():
                        print(f"  {key.replace('_', ' ').title()}: {value:,}")
                
                elif cmd == 'defaults':
                    self.explain_defaults()
                
                else:
                    print("Unknown command. Try: pair A V, search A, stats, defaults, or quit")
                
                print()
                
            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"Error: {e}")


def main():
    """Main function to demonstrate usage."""
    # Find the kerning file
    kerning_file = Path("./sandbox/python_tests/font_parsing/temp_font_work/inter_18pt_regular_kern.txt")
    
    if not kerning_file.exists():
        print(f"Kerning file not found: {kerning_file}")
        print("Please run the extractor first!")
        return
    
    # Create reader
    reader = KerningReader(kerning_file)
    
    # Show some example queries
    print("\n" + "=" * 50)
    print("KERNING DATA EXAMPLES")
    print("=" * 50)
    
    # Check A-V kerning
    print("Example queries:")
    reader.print_pair_info("A", "V")
    print()
    reader.print_pair_info("A", "v")
    print()
    reader.print_pair_info("T", "A")
    print()
    reader.print_pair_info("W", "A")
    print()
    
    # Show stats
    stats = reader.get_stats()
    print("Overall Statistics:")
    for key, value in stats.items():
        print(f"  {key.replace('_', ' ').title()}: {value:,}")
    
    # Start interactive mode
    reader.interactive_query()


if __name__ == "__main__":
    main()
