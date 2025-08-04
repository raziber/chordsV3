"""
Simple runner script for the Inter font kerning extractor.

Author: Razi Berg
"""

from pathlib import Path
from kern_extractor import InterKerningExtractor


def get_assets_font_dir():
    """Get the path to the assets fonts directory."""
    assets_dir = Path(__file__).parent.parent.parent.parent / "assets" / "fonts" / "inter"
    return assets_dir if assets_dir.exists() else None


def extract_specific_instance():
    """Extract kerning for a specific font instance."""
    assets_dir = get_assets_font_dir()
    
    if assets_dir:
        print(f"Using existing fonts from: {assets_dir}")
        extractor = InterKerningExtractor(existing_fonts_dir=str(assets_dir))
        
        # Set up tools first (needed for kern-dump even with existing fonts)
        extractor.setup_tools()
        
        # List available fonts
        fonts = extractor.get_available_fonts()
        if not fonts:
            print("No Inter fonts found in assets directory")
            return
        
        # Use Inter 18pt Regular as example
        target_font = "Inter_18pt-Regular.ttf"
        if target_font in fonts:
            font_path = fonts[target_font]['path']
            kerning_file = extractor.extract_kerning_pairs(
                font_path, 
                "inter_18pt_regular_kern.txt"
            )
            
            if kerning_file:
                stats = extractor.analyze_kerning_file(kerning_file)
                print(f"Extracted {stats['total_pairs']} kerning pairs from {target_font}")
                print(f"Output file: {kerning_file}")
        else:
            print(f"Font {target_font} not found. Available fonts:")
            for font_name in fonts.keys():
                print(f"  {font_name}")
    else:
        print("Assets directory not found, using download method...")
        extractor = InterKerningExtractor()
        
        # Set up tools
        extractor.setup_tools()
        
        # Download Inter font
        variable_font = extractor.download_inter_font()
        if not variable_font:
            return
        
        # Create a specific static instance (Regular weight, 14pt optical size)
        static_font = extractor.create_static_instance(variable_font, weight=400, optical_size=14)
        
        if static_font:
            # Extract kerning pairs
            kerning_file = extractor.extract_kerning_pairs(
                static_font, 
                "inter_regular_14pt_kern.txt"
            )
            
            if kerning_file:
                # Analyze the results
                stats = extractor.analyze_kerning_file(kerning_file)
                print(f"Extracted {stats['total_pairs']} kerning pairs")
                print(f"Output file: {kerning_file}")


def extract_all_variants():
    """Extract kerning for all common font variants."""
    assets_dir = get_assets_font_dir()
    
    if assets_dir:
        print(f"Using existing fonts from: {assets_dir}")
        extractor = InterKerningExtractor(existing_fonts_dir=str(assets_dir))
    else:
        print("Assets directory not found, using download method...")
        extractor = InterKerningExtractor()
    
    results = extractor.extract_all_variants()
    
    print(f"Extracted kerning for {len(results)} font variants")
    for variant, file_path in results.items():
        print(f"  {variant}: {file_path}")


if __name__ == "__main__":
    print("Choose extraction method:")
    print("1. Extract specific instance (Regular 14pt)")
    print("2. Extract all variants")
    
    choice = input("Enter choice (1 or 2): ").strip()
    
    if choice == "1":
        extract_specific_instance()
    elif choice == "2":
        extract_all_variants()
    else:
        print("Invalid choice. Running all variants extraction...")
        extract_all_variants()
