import struct

class FontReader:
    def __init__(self, path_to_font):
        self.stream = open(path_to_font, 'rb')

    def read_uint16(self):
        return struct.unpack('>H', self.stream.read(2))[0]

    def read_uint32(self):
        return struct.unpack('>I', self.stream.read(4))[0]

    def read_tag(self):
        tag_bytes = self.stream.read(4)
        try:
            return tag_bytes.decode('ascii')
        except UnicodeDecodeError:
            # If ASCII decoding fails, return hex representation
            return tag_bytes.hex().upper()

    def skip_bytes(self, num):
        self.stream.seek(num, 1)

    def seek_to(self, position):
        self.stream.seek(position, 0)

    def get_position(self):
        return self.stream.tell()

    def dispose(self):
        self.stream.close()

def parse_font(font_path):
    reader = FontReader(font_path)
    try:
        # -- Offset Subtable --
        scaler_type = reader.read_uint32()
        print(f"Scaler Type: 0x{scaler_type:08X}")
        
        num_tables = reader.read_uint16()
        search_range = reader.read_uint16()
        entry_selector = reader.read_uint16()
        range_shift = reader.read_uint16()
        
        print(f"NumTables: {num_tables}")
        print(f"SearchRange: {search_range}")
        print(f"EntrySelector: {entry_selector}")
        print(f"RangeShift: {range_shift}")
        print()

        # -- Table Directory --
        tables = []
        for i in range(num_tables):
            tag = reader.read_tag()
            checksum = reader.read_uint32()
            offset = reader.read_uint32()
            length = reader.read_uint32()
            
            tables.append({
                'tag': tag,
                'checksum': checksum,
                'offset': offset,
                'length': length
            })
            
            print(f"Table {i+1}: Tag='{tag}' Offset={offset} Length={length} Checksum=0x{checksum:08X}")
        
        # Sort tables by offset to see the structure
        print("\nTables sorted by offset:")
        sorted_tables = sorted(tables, key=lambda x: x['offset'])
        for table in sorted_tables:
            print(f"  {table['tag']:4} at offset {table['offset']:8} (length: {table['length']:6})")
            
    finally:
        reader.dispose()

# Example usage:
if __name__ == "__main__":
    parse_font('./assets/fonts/Inter/Inter_18pt-Regular.ttf')