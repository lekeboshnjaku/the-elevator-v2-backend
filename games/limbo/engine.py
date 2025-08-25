import hashlib
import hmac
import json
import os
from pathlib import Path
from typing import Dict, Any, Tuple, List, Optional, Union
from functools import lru_cache  # cache config to avoid repeated disk I/O

# Default values (fallback if config file is missing)
DEFAULT_HOUSE_EDGE = 0.01
DEFAULT_MIN_TARGET = 1.01
DEFAULT_MAX_TARGET = 1000000

def sha256_hex(data: str) -> str:
    """Generate SHA256 hash of the input data and return as hex string."""
    return hashlib.sha256(data.encode('utf-8')).hexdigest()

def hmac_sha256(key: str, message: str) -> bytes:
    """Generate HMAC-SHA256 using the key and message."""
    return hmac.new(
        key=key.encode('utf-8'),
        msg=message.encode('utf-8'),
        digestmod=hashlib.sha256
    ).digest()

def get_random_float(server_seed: str, client_seed: str, nonce: int) -> float:
    """
    Generate a random float between 0 and 1 using provably fair method.
    
    Uses the first 52 bits of HMAC-SHA256(server_seed, client_seed:nonce)
    divided by 2^52 to get a value in range [0, 1).
    """
    message = f"{client_seed}:{nonce}"
    hash_bytes = hmac_sha256(server_seed, message)
    
    # Extract first 52 bits (6.5 bytes) and convert to integer
    # We'll use the first 7 bytes and mask the last 4 bits
    value = 0
    for i in range(7):
        value = (value << 8) | hash_bytes[i]
    
    # Mask to get exactly 52 bits
    value = value >> 4
    value = value & ((1 << 52) - 1)
    
    # Convert to float in range [0, 1)
    return value / (2 ** 52)

@lru_cache(maxsize=1)
def load_config() -> Dict[str, Any]:
    """
    Load game configuration from index.json.
    Falls back to default values if file is missing or invalid.
    """
    try:
        config_path = Path(__file__).resolve().parent / "index.json"
        with open(config_path, 'r') as f:
            config = json.load(f)
        
        # Validate required fields
        house_edge = config.get('houseEdge', DEFAULT_HOUSE_EDGE)
        min_target = config.get('targets', {}).get('min', DEFAULT_MIN_TARGET)
        max_target = config.get('targets', {}).get('max', DEFAULT_MAX_TARGET)
        
        return {
            'house_edge': house_edge,
            'min_target': min_target,
            'max_target': max_target,
            'raw_config': config  # Keep the original config for reference
        }
    except (FileNotFoundError, json.JSONDecodeError, KeyError) as e:
        print(f"Warning: Could not load config, using defaults. Error: {e}")
        return {
            'house_edge': DEFAULT_HOUSE_EDGE,
            'min_target': DEFAULT_MIN_TARGET,
            'max_target': DEFAULT_MAX_TARGET,
            'raw_config': {}
        }

def p_win(target: float, house_edge: float = None) -> float:
    """
    Calculate the probability of winning for a given target multiplier.
    
    Args:
        target: The target multiplier
        house_edge: The house edge (defaults to config value)
        
    Returns:
        The probability of winning (between 0 and 1)
    """
    if house_edge is None:
        house_edge = load_config()['house_edge']
        
    return (1 - house_edge) / target

def play(server_seed: str, client_seed: str, nonce: int, bet: float, target: float) -> Dict[str, Any]:
    """
    Execute a single round of Limbo with the given parameters.
    
    Args:
        server_seed: The server seed (secret until reveal)
        client_seed: The client seed (public)
        nonce: The nonce value (increments each play)
        bet: The bet amount
        target: The target multiplier
    
    Returns:
        Dict containing the game outcome and details
    """
    config = load_config()
    house_edge = config['house_edge']
    min_target = config['min_target']
    max_target = config['max_target']
    
    # Validate inputs
    if target < min_target or target > max_target:
        raise ValueError(f"Target must be between {min_target} and {max_target}")
    if bet <= 0:
        raise ValueError("Bet must be greater than 0")
    
    # Calculate win probability
    win_probability = p_win(target, house_edge)
    
    # Generate random value and determine outcome
    r = get_random_float(server_seed, client_seed, nonce)
    is_win = r < win_probability
    
    # Calculate payout
    payout_amount = bet * target if is_win else 0
    
    # Calculate the multiplier result (for display purposes)
    # In Limbo, the result is the "multiplier" that was achieved
    # We can reverse-engineer this from r
    if r == 0:  # Edge case
        result_multiplier = max_target
    else:
        result_multiplier = (1 - house_edge) / r
        
    # Clamp result to max_target
    result_multiplier = min(result_multiplier, max_target)
    
    return {
        'bet': bet,
        'target': target,
        'nonce': nonce,
        'win': is_win,
        'payout': payout_amount,
        'profit': payout_amount - bet,
        'multiplier': result_multiplier,
        'server_seed': server_seed,
        'server_seed_hash': sha256_hex(server_seed),
        'client_seed': client_seed,
        'win_probability': win_probability,
        'house_edge': house_edge,
        'rng_value': r
    }

def simulate(target: float, n: int, bet: float = 1.0) -> Dict[str, Any]:
    """
    Simulate n plays with the given target and bet amount.
    
    Args:
        target: The target multiplier
        n: Number of simulations to run
        bet: The bet amount (default: 1.0)
        
    Returns:
        Dict containing simulation statistics
    """
    if n <= 0:
        raise ValueError("Number of simulations must be positive")
    
    # Use a fixed server seed for simulations
    server_seed = "simulation_seed_for_testing_only"
    client_seed = "simulation_client_seed"
    
    total_bet = 0
    total_payout = 0
    wins = 0
    
    results = []
    
    for i in range(n):
        result = play(server_seed, client_seed, i, bet, target)
        total_bet += bet
        total_payout += result['payout']
        if result['win']:
            wins += 1
        results.append(result)
    
    empirical_win_rate = wins / n
    theoretical_win_rate = p_win(target)
    rtp = total_payout / total_bet
    
    return {
        'target': target,
        'simulations': n,
        'bet': bet,
        'total_bet': total_bet,
        'total_payout': total_payout,
        'wins': wins,
        'empirical_win_rate': empirical_win_rate,
        'theoretical_win_rate': theoretical_win_rate,
        'win_rate_difference': abs(empirical_win_rate - theoretical_win_rate),
        'rtp': rtp,
        'results': results
    }

if __name__ == "__main__":
    # Demonstrate a single play
    server_seed = "example_server_seed_very_secret"
    client_seed = "example_client_seed_can_be_public"
    nonce = 1
    bet = 100
    target = 2.0  # 2x multiplier
    
    # Show the server seed hash (this would be shown to the player before the game)
    print(f"Server Seed Hash: {sha256_hex(server_seed)}")
    
    # Execute the play
    result = play(server_seed, client_seed, nonce, bet, target)
    
    # Display the result
    print(f"\nGame Result:")
    print(f"Bet: {result['bet']}")
    print(f"Target: {result['target']}x")
    print(f"Result Multiplier: {result['multiplier']:.2f}x")
    print(f"Win: {result['win']}")
    print(f"Payout: {result['payout']}")
    print(f"Profit: {result['profit']}")
    print(f"\nVerification:")
    print(f"Server Seed: {result['server_seed']}")
    print(f"Client Seed: {result['client_seed']}")
    print(f"Nonce: {result['nonce']}")
    print(f"Win Probability: {result['win_probability']:.4f}")
    print(f"RNG Value: {result['rng_value']:.8f}")
    
    # Run a quick simulation
    print("\nRunning a quick simulation (1000 plays)...")
    sim = simulate(target=2.0, n=1000)
    print(f"Theoretical Win Rate: {sim['theoretical_win_rate']:.4f}")
    print(f"Empirical Win Rate: {sim['empirical_win_rate']:.4f}")
    print(f"Difference: {sim['win_rate_difference']:.4f}")
    print(f"RTP: {sim['rtp']:.4f}")
