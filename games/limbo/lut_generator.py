import json
import os
from pathlib import Path
from typing import Dict, Any, List, Tuple
from decimal import Decimal, getcontext

# Set high precision for decimal calculations
getcontext().prec = 28

def load_config() -> Dict[str, Any]:
    """
    Load game configuration from index.json.
    Returns a dictionary with house_edge, min_target, and max_target.
    """
    config_path = Path(__file__).resolve().parent / "index.json"
    try:
        with open(config_path, 'r') as f:
            config = json.load(f)
        
        house_edge = config.get('houseEdge', 0.01)
        min_target = config.get('targets', {}).get('min', 1.01)
        max_target = config.get('targets', {}).get('max', 1000000)
        
        return {
            'house_edge': house_edge,
            'min_target': min_target,
            'max_target': max_target
        }
    except (FileNotFoundError, json.JSONDecodeError) as e:
        print(f"Warning: Could not load config, using defaults. Error: {e}")
        return {
            'house_edge': 0.01,
            'min_target': 1.01,
            'max_target': 1000000
        }

def generate_targets(min_target: float, max_target: float) -> List[float]:
    """
    Generate a list of targets with adaptive step sizes.
    
    Steps:
    - 1.01..10: step 0.01
    - 10..100: step 0.1
    - 100..1,000: step 1
    - 1,000..10,000: step 10
    - 10,000..100,000: step 100
    - 100,000..1,000,000: step 1,000
    """
    targets = []
    
    # 1.01..10: step 0.01
    start = max(min_target, 1.01)
    end = min(max_target, 10.0)
    current = start
    while current <= end:
        targets.append(round(current, 2))  # 2 decimal places
        current += 0.01
    
    # 10..100: step 0.1
    start = max(min_target, 10.0)
    if start == 10.0 and targets and targets[-1] == 10.0:
        # Avoid duplicate if 10.0 was already added
        start += 0.1
    end = min(max_target, 100.0)
    current = start
    while current <= end:
        targets.append(round(current, 1))  # 1 decimal place
        current += 0.1
    
    # 100..1,000: step 1
    start = max(min_target, 100.0)
    if start == 100.0 and targets and targets[-1] == 100.0:
        # Avoid duplicate if 100.0 was already added
        start += 1.0
    end = min(max_target, 1000.0)
    current = start
    while current <= end:
        targets.append(int(current))  # 0 decimal places (integer)
        current += 1.0
    
    # 1,000..10,000: step 10
    start = max(min_target, 1000.0)
    if start == 1000.0 and targets and targets[-1] == 1000.0:
        # Avoid duplicate if 1000.0 was already added
        start += 10.0
    end = min(max_target, 10000.0)
    current = start
    while current <= end:
        targets.append(int(current))  # 0 decimal places (integer)
        current += 10.0
    
    # 10,000..100,000: step 100
    start = max(min_target, 10000.0)
    if start == 10000.0 and targets and targets[-1] == 10000.0:
        # Avoid duplicate if 10000.0 was already added
        start += 100.0
    end = min(max_target, 100000.0)
    current = start
    while current <= end:
        targets.append(int(current))  # 0 decimal places (integer)
        current += 100.0
    
    # 100,000..1,000,000: step 1,000
    start = max(min_target, 100000.0)
    if start == 100000.0 and targets and targets[-1] == 100000.0:
        # Avoid duplicate if 100000.0 was already added
        start += 1000.0
    end = min(max_target, 1000000.0)
    current = start
    while current <= end:
        targets.append(int(current))  # 0 decimal places (integer)
        current += 1000.0
    
    return targets

def compute_lut_entry(target: float, house_edge: float) -> Dict[str, float]:
    """
    Compute the LUT entry for a given target and house edge.
    
    Returns a dictionary with target, pWin, and rtp.
    """
    # Use Decimal for precise calculations
    target_dec = Decimal(str(target))
    house_edge_dec = Decimal(str(house_edge))
    
    # Calculate pWin and rtp
    p_win = (Decimal('1.0') - house_edge_dec) / target_dec
    rtp = Decimal('1.0') - house_edge_dec
    
    # Convert back to float with appropriate precision
    return {
        'target': float(target),
        'winProbability': float(p_win),
        'rtp': float(rtp)
    }

def generate_lut() -> List[Dict[str, float]]:
    """
    Generate the complete LUT for all targets.
    
    Returns a list of dictionaries, each with target, pWin, and rtp.
    """
    config = load_config()
    house_edge = config['house_edge']
    min_target = config['min_target']
    max_target = config['max_target']
    
    targets = generate_targets(min_target, max_target)
    lut = [compute_lut_entry(target, house_edge) for target in targets]
    
    return lut

def write_lut_to_file(lut: List[Dict[str, float]], file_path: str = None) -> str:
    """
    Write the LUT to a JSON file.
    
    Args:
        lut: The LUT to write
        file_path: The path to write to (default: lut.json in the same directory)
    
    Returns:
        The path to the written file
    """
    if file_path is None:
        file_path = Path(__file__).resolve().parent / "lut.json"
    
    with open(file_path, 'w') as f:
        json.dump(lut, f, indent=2)
    
    return str(file_path)

def main():
    """Generate the LUT and write it to a file."""
    print("Generating Limbo LUT...")
    
    # Load configuration
    config = load_config()
    print(f"Configuration loaded:")
    print(f"  House Edge: {config['house_edge']}")
    print(f"  Min Target: {config['min_target']}")
    print(f"  Max Target: {config['max_target']}")
    
    # Generate LUT
    lut = generate_lut()
    
    # Write to file
    file_path = write_lut_to_file(lut)
    
    # Print summary
    print(f"LUT generated with {len(lut)} entries and written to {file_path}")
    if lut:
        print("\nFirst entry:")
        print(f"  Target: {lut[0]['target']}")
        print(f"  Win Probability: {lut[0]['winProbability']}")
        print(f"  RTP: {lut[0]['rtp']}")
        
        print("\nLast entry:")
        print(f"  Target: {lut[-1]['target']}")
        print(f"  Win Probability: {lut[-1]['winProbability']}")
        print(f"  RTP: {lut[-1]['rtp']}")

if __name__ == "__main__":
    main()
