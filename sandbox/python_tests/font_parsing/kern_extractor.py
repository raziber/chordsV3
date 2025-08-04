"""
Inter Font Kerning Extractor

Uses Adobe's kerning dumper to extract GPOS kerning pairs from Inter font.
Supports both variable font and static instances.

Author: Razi Berg
"""

import os
import subprocess
import sys
import urllib.request
import zipfile
from pathlib import Path
from typing import Optional, Tuple


class InterKerningExtractor:
    """Extract kerning data from Inter font using Adobe's kern-dump tool."""
    
    def __init__(self, work_dir: str = None, existing_fonts_dir: str = None):
        """Initialize extractor with working directory."""
        # Default to temp_font_work inside the script directory
        if work_dir is None:
            script_dir = Path(__file__).parent
            work_dir = script_dir / "temp_font_work"
        
        self.work_dir = Path(work_dir)
        self.work_dir.mkdir(exist_ok=True)
        self.kern_dump_dir = self.work_dir / "kern-dump"
        
        # Use existing fonts directory if provided, otherwise create temp directory
        if existing_fonts_dir:
            self.font_dir = Path(existing_fonts_dir)
            self.use_existing_fonts = True
        else:
            self.font_dir = self.work_dir / "fonts"
            self.font_dir.mkdir(exist_ok=True)
            self.use_existing_fonts = False
    
    def setup_tools(self) -> bool:
        """Download and set up required tools."""
        print("Setting up kerning extraction tools...")
        
        # Check if fonttools is installed
        try:
            import fontTools
            print("✓ fonttools is available")
        except ImportError:
            print("Installing fonttools...")
            subprocess.run([sys.executable, "-m", "pip", "install", "fonttools"], check=True)
            print("✓ fonttools installed")
        
        # Clone kern-dump if not exists
        if not self.kern_dump_dir.exists():
            print("Cloning Adobe's kern-dump tool...")
            subprocess.run([
                "git", "clone", 
                "https://github.com/adobe-type-tools/kern-dump",
                str(self.kern_dump_dir)
            ], check=True)
            print("✓ kern-dump cloned")
        else:
            print("✓ kern-dump already available")
        
        return True
    
    def get_available_fonts(self) -> dict:
        """Get list of available Inter fonts and their properties."""
        if not self.use_existing_fonts:
            return {}
        
        fonts = {}
        for font_file in self.font_dir.glob("Inter_*.ttf"):
            # Parse font filename: Inter_18pt-Regular.ttf
            name_parts = font_file.stem.split('-')
            if len(name_parts) >= 2:
                size_part = name_parts[0].replace('Inter_', '').replace('pt', '')
                weight_part = name_parts[1]
                
                try:
                    optical_size = int(size_part)
                    fonts[font_file.name] = {
                        'path': font_file,
                        'optical_size': optical_size,
                        'weight': weight_part,
                        'is_italic': 'Italic' in weight_part
                    }
                except ValueError:
                    continue
        
        return fonts
    
    def download_inter_font(self) -> Path:
        """Download Inter variable font from GitHub releases or use existing fonts."""
        if self.use_existing_fonts:
            print("✓ Using existing Inter fonts from assets directory")
            return self.font_dir
        
        inter_font_path = self.font_dir / "Inter-Variable.ttf"
        
        if inter_font_path.exists():
            print("✓ Inter font already downloaded")
            return inter_font_path
        
        print("Downloading Inter variable font...")
        
        # Inter GitHub release URL (latest)
        download_url = "https://github.com/rsms/inter/releases/latest/download/Inter.zip"
        zip_path = self.font_dir / "Inter.zip"
        
        try:
            urllib.request.urlretrieve(download_url, zip_path)
            
            # Extract the variable font
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                # Look for Inter-Variable.ttf in the zip
                for file_info in zip_ref.filelist:
                    if file_info.filename.endswith("Inter-Variable.ttf"):
                        # Extract to our font directory
                        zip_ref.extract(file_info, self.font_dir)
                        # Move to expected location
                        extracted_path = self.font_dir / file_info.filename
                        extracted_path.rename(inter_font_path)
                        break
            
            # Clean up zip file
            zip_path.unlink()
            print("✓ Inter variable font downloaded")
            
        except Exception as e:
            print(f"Error downloading Inter font: {e}")
            print("Please manually download Inter-Variable.ttf to:", inter_font_path)
            return None
        
        return inter_font_path
    
    def create_static_instance(self, 
                             font_path: Path, 
                             weight: int = 400, 
                             optical_size: int = 14) -> Path:
        """Create a static font instance from variable font."""
        output_name = f"Inter-w{weight}-opsz{optical_size}.ttf"
        output_path = self.font_dir / output_name
        
        if output_path.exists():
            print(f"✓ Static instance already exists: {output_name}")
            return output_path
        
        print(f"Creating static instance: weight={weight}, optical_size={optical_size}")
        
        try:
            subprocess.run([
                sys.executable, "-m", "fontTools.varLib.instancer",
                str(font_path),
                f"wght={weight}",
                f"opsz={optical_size}",
                "-o", str(output_path)
            ], check=True)
            
            print(f"✓ Created static instance: {output_name}")
            return output_path
            
        except subprocess.CalledProcessError as e:
            print(f"Error creating static instance: {e}")
            return None
    
    def extract_kerning_pairs(self, font_path: Path, output_name: str = None) -> Path:
        """Extract kerning pairs from font using Adobe's kern-dump."""
        if not font_path.exists():
            raise FileNotFoundError(f"Font file not found: {font_path}")
        
        if output_name is None:
            output_name = f"{font_path.stem}_kern.txt"
        
        output_path = self.work_dir / output_name
        dumper_script = self.kern_dump_dir / "getKerningPairsFromOTF.py"
        
        print(f"Extracting kerning pairs from {font_path.name}...")
        
        try:
            with open(output_path, 'w') as output_file:
                subprocess.run([
                    sys.executable,
                    str(dumper_script),
                    str(font_path)
                ], stdout=output_file, check=True)
            
            print(f"✓ Kerning pairs extracted to: {output_path}")
            return output_path
            
        except subprocess.CalledProcessError as e:
            print(f"Error extracting kerning pairs: {e}")
            return None
    
    def extract_all_variants(self) -> dict:
        """Extract kerning data for multiple font variants."""
        results = {}
        
        # Set up tools and get font source
        self.setup_tools()
        font_source = self.download_inter_font()
        
        if not font_source:
            return results
        
        if self.use_existing_fonts:
            # Use existing static fonts
            print("\n=== Using Existing Static Fonts ===")
            available_fonts = self.get_available_fonts()
            
            # Extract kerning from a selection of existing fonts
            selected_fonts = [
                'Inter_18pt-Regular.ttf',
                'Inter_24pt-Regular.ttf', 
                'Inter_28pt-Regular.ttf',
                'Inter_18pt-Bold.ttf',
                'Inter_24pt-Bold.ttf',
                'Inter_28pt-Bold.ttf',
                'Inter_18pt-Medium.ttf',
                'Inter_24pt-Medium.ttf',
                'Inter_28pt-Medium.ttf'
            ]
            
            for font_name in selected_fonts:
                if font_name in available_fonts:
                    font_info = available_fonts[font_name]
                    font_path = font_info['path']
                    
                    # Create descriptive output name
                    weight = font_info['weight'].lower()
                    size = font_info['optical_size']
                    output_name = f"inter_{weight}_{size}pt_kern.txt"
                    
                    print(f"Extracting from {font_name}...")
                    kerning_output = self.extract_kerning_pairs(font_path, output_name)
                    if kerning_output:
                        results[f'{weight}_{size}pt'] = kerning_output
        
        else:
            # Original variable font logic
            variable_font = font_source
            
            # Extract from variable font directly
            print("\n=== Extracting from Variable Font ===")
            variable_output = self.extract_kerning_pairs(
                variable_font, 
                "inter_variable_kern.txt"
            )
            if variable_output:
                results['variable'] = variable_output
            
            # Create and extract from common static instances
            instances = [
                (400, 14),  # Regular, small optical size
                (400, 28),  # Regular, large optical size
                (700, 14),  # Bold, small optical size
                (700, 28),  # Bold, large optical size
            ]
            
            print("\n=== Creating Static Instances ===")
            for weight, opsz in instances:
                static_font = self.create_static_instance(variable_font, weight, opsz)
                if static_font:
                    output_name = f"inter_w{weight}_opsz{opsz}_kern.txt"
                    kerning_output = self.extract_kerning_pairs(static_font, output_name)
                    if kerning_output:
                        results[f'w{weight}_opsz{opsz}'] = kerning_output
        
        return results
    
    def analyze_kerning_file(self, kerning_file: Path) -> dict:
        """Analyze extracted kerning data and provide statistics."""
        if not kerning_file.exists():
            return {}
        
        stats = {
            'total_pairs': 0,
            'positive_adjustments': 0,
            'negative_adjustments': 0,
            'zero_adjustments': 0,
            'sample_pairs': []
        }
        
        with open(kerning_file, 'r') as f:
            for line_num, line in enumerate(f, 1):
                line = line.strip()
                if not line or line.startswith('#'):
                    continue
                
                stats['total_pairs'] += 1
                
                # Parse kerning value (assumes format: glyph1 glyph2 adjustment)
                parts = line.split()
                if len(parts) >= 3:
                    try:
                        adjustment = int(parts[-1])
                        if adjustment > 0:
                            stats['positive_adjustments'] += 1
                        elif adjustment < 0:
                            stats['negative_adjustments'] += 1
                        else:
                            stats['zero_adjustments'] += 1
                        
                        # Collect sample pairs
                        if len(stats['sample_pairs']) < 10:
                            stats['sample_pairs'].append({
                                'glyph1': parts[0],
                                'glyph2': parts[1],
                                'adjustment': adjustment
                            })
                    except (ValueError, IndexError):
                        continue
        
        return stats


def main():
    """Main execution function."""
    print("Inter Font Kerning Extractor")
    print("=" * 50)
    
    # Use existing fonts from assets directory
    assets_font_dir = Path(__file__).parent.parent.parent.parent / "assets" / "fonts" / "inter"
    
    if assets_font_dir.exists():
        print(f"Using existing Inter fonts from: {assets_font_dir}")
        extractor = InterKerningExtractor(existing_fonts_dir=str(assets_font_dir))
    else:
        print("Assets directory not found, will download fonts...")
        extractor = InterKerningExtractor()
    
    try:
        # Extract kerning for all variants
        results = extractor.extract_all_variants()
        
        if not results:
            print("No kerning data extracted. Please check the setup.")
            return
        
        print("\n" + "=" * 50)
        print("EXTRACTION COMPLETE")
        print("=" * 50)
        
        # Analyze and report on extracted data
        for variant, output_file in results.items():
            print(f"\n--- {variant.upper()} ---")
            print(f"File: {output_file}")
            
            stats = extractor.analyze_kerning_file(output_file)
            if stats:
                print(f"Total pairs: {stats['total_pairs']}")
                print(f"Positive adjustments: {stats['positive_adjustments']}")
                print(f"Negative adjustments: {stats['negative_adjustments']}")
                print(f"Zero adjustments: {stats['zero_adjustments']}")
                
                if stats['sample_pairs']:
                    print("Sample pairs:")
                    for pair in stats['sample_pairs'][:5]:
                        print(f"  {pair['glyph1']} + {pair['glyph2']} = {pair['adjustment']}")
        
        print(f"\nAll files saved in: {extractor.work_dir}")
        
    except KeyboardInterrupt:
        print("\nOperation cancelled by user.")
    except Exception as e:
        print(f"Error during extraction: {e}")
        raise


if __name__ == "__main__":
    main()