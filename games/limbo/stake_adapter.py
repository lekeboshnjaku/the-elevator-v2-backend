"""
Stake Engine Adapter for Limbo Game

This module provides a minimal adapter that maps the Limbo engine functions
to the Stake Engine math-sdk interface.
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional, Union

# Import from local engine and lut_generator modules
from engine import play as engine_play
from engine import p_win, load_config, sha256_hex
from lut_generator import generate_lut as generate_lut_data
from lut_generator import write_lut_to_file

# Path constants
ROOT_DIR = Path(__file__).resolve().parent
CONFIG_PATH = ROOT_DIR / "index.json"
LUT_PATH = ROOT_DIR / "lut.json"

def metadata() -> Dict[str, Any]:
    """
    Return metadata about the game.
    
    Returns:
        Dict with name, version, and rngType
    """
    try:
        with open(CONFIG_PATH, 'r') as f:
            config = json.load(f)
        
        return {
            "name": config.get("name", "Limbo"),
            "version": config.get("version", "1.0.0"),
            "rngType": config.get("rng", {}).get("type", "HMAC_SHA256_52_BITS"),
            "houseEdge": config.get("houseEdge", 0.01),
            "minTarget": config.get("targets", {}).get("min", 1.01),
            "maxTarget": config.get("targets", {}).get("max", 1000000)
        }
    except (FileNotFoundError, json.JSONDecodeError):
        # Fallback values if config can't be loaded
        return {
            "name": "Limbo",
            "version": "1.0.0",
            "rngType": "HMAC_SHA256_52_BITS",
            "houseEdge": 0.01,
            "minTarget": 1.01,
            "maxTarget": 1000000
        }

def get_config() -> Dict[str, Any]:
    """
    Load and return the game configuration.
    
    Returns:
        Dict containing the game configuration
    """
    return load_config()

def generate_lut() -> str:
    """
    Generate the lookup table and write it to file.
    
    Returns:
        Path to the generated LUT file
    """
    lut_data = generate_lut_data()
    return write_lut_to_file(lut_data, str(LUT_PATH))

def play(server_seed: str, client_seed: str, nonce: int, bet: float, target: float) -> Dict[str, Any]:
    """
    Execute a game round with the given parameters.
    
    Args:
        server_seed: The server seed (secret until reveal)
        client_seed: The client seed (public)
        nonce: The nonce value (increments each play)
        bet: The bet amount
        target: The target multiplier
    
    Returns:
        Dict containing the game outcome and details
    """
    return engine_play(server_seed, client_seed, nonce, bet, target)

def evaluate(server_seed: str, client_seed: str, nonce: int, bet_amount: float, 
             target: float) -> Dict[str, Any]:
    """
    Evaluate a bet with the given parameters.
    
    This is an alias for play() that matches the math-sdk interface.
    
    Args:
        server_seed: The server seed
        client_seed: The client seed
        nonce: The nonce value
        bet_amount: The bet amount
        target: The target multiplier
    
    Returns:
        Dict containing the evaluation result
    """
    result = play(server_seed, client_seed, nonce, bet_amount, target)
    
    # Restructure result to match expected SDK format if needed
    return {
        "bet": bet_amount,
        "target": target,
        "multiplier": result["multiplier"],
        "win": result["win"],
        "payout": result["payout"],
        "profit": result["profit"],
        "nonce": nonce,
        "serverSeed": server_seed,
        "clientSeed": client_seed,
        "serverSeedHash": result["server_seed_hash"],
        "winProbability": result["win_probability"],
        "rngValue": result["rng_value"]
    }
