#!/usr/bin/env python3
"""
Test script for the Limbo game engine.
Simulates 100,000 plays and verifies win probability and RTP.
"""

import sys
import time
from pathlib import Path
from typing import Dict, Any, List, Tuple

# Import engine functions
from engine import play, p_win, load_config

def run_simulation(target: float, n_plays: int = 100000, bet: float = 1.0) -> Dict[str, Any]:
    """
    Run a simulation of n_plays at the given target and bet amount.
    
    Args:
        target: Target multiplier
        n_plays: Number of plays to simulate
        bet: Bet amount
        
    Returns:
        Dictionary with simulation results
    """
    print(f"Running simulation: {n_plays:,} plays at {target}x target...")
    start_time = time.time()
    
    # Fixed seeds for deterministic testing
    server_seed = "test_server_seed_for_simulation_verification"
    client_seed = "test_client_seed_for_simulation_verification"
    
    # Tracking variables
    total_bet = 0.0
    total_payout = 0.0
    wins = 0
    losses = 0
    
    # Run simulation
    for nonce in range(n_plays):
        result = play(server_seed, client_seed, nonce, bet, target)
        
        total_bet += bet
        total_payout += result['payout']
        
        if result['win']:
            wins += 1
        else:
            losses += 1
            
        # Optional: progress indicator for large simulations
        if n_plays >= 10000 and nonce % (n_plays // 10) == 0 and nonce > 0:
            print(f"  Progress: {nonce/n_plays*100:.1f}% complete...")
    
    # Calculate metrics
    empirical_win_rate = wins / n_plays
    theoretical_win_rate = p_win(target)
    win_rate_diff = abs(empirical_win_rate - theoretical_win_rate)
    
    rtp = total_payout / total_bet
    expected_rtp = 1.0 - load_config()['house_edge']
    rtp_diff = abs(rtp - expected_rtp)
    
    elapsed_time = time.time() - start_time
    
    return {
        'target': target,
        'plays': n_plays,
        'bet': bet,
        'wins': wins,
        'losses': losses,
        'total_bet': total_bet,
        'total_payout': total_payout,
        'empirical_win_rate': empirical_win_rate,
        'theoretical_win_rate': theoretical_win_rate,
        'win_rate_diff': win_rate_diff,
        'rtp': rtp,
        'expected_rtp': expected_rtp,
        'rtp_diff': rtp_diff,
        'elapsed_time': elapsed_time
    }

def print_results(results: Dict[str, Any]) -> None:
    """Print a summary of the simulation results."""
    print("\n=== SIMULATION RESULTS ===")
    print(f"Target multiplier: {results['target']}x")
    print(f"Total plays: {results['plays']:,}")
    print(f"Wins: {results['wins']:,} ({results['wins']/results['plays']*100:.2f}%)")
    print(f"Losses: {results['losses']:,} ({results['losses']/results['plays']*100:.2f}%)")
    print("\n=== VERIFICATION ===")
    print(f"Win probability (formula): {results['theoretical_win_rate']:.6f}")
    print(f"Win probability (empirical): {results['empirical_win_rate']:.6f}")
    print(f"Win probability difference: {results['win_rate_diff']:.6f}")
    print(f"RTP (expected): {results['expected_rtp']:.6f}")
    print(f"RTP (empirical): {results['rtp']:.6f}")
    print(f"RTP difference: {results['rtp_diff']:.6f}")
    print(f"\nSimulation completed in {results['elapsed_time']:.2f} seconds")

def main():
    """Run the test simulation and verify results."""
    # Test parameters
    target = 2.0  # 2x multiplier
    n_plays = 100000  # 100,000 plays
    bet = 1.0  # $1 bet
    
    # Run simulation
    results = run_simulation(target, n_plays, bet)
    
    # Print results
    print_results(results)
    
    # Verify results with assertions
    # Win probability should be within ±0.002 of theoretical
    assert results['win_rate_diff'] <= 0.002, \
        f"Win probability difference too high: {results['win_rate_diff']:.6f} > 0.002"
    
    # RTP should be within ±0.01 of expected (0.99)
    assert results['rtp_diff'] <= 0.01, \
        f"RTP difference too high: {results['rtp_diff']:.6f} > 0.01"
    
    # Use plain ASCII to avoid Unicode issues on some Windows consoles
    print("\nAll tests passed!")
    return 0

if __name__ == "__main__":
    sys.exit(main())
