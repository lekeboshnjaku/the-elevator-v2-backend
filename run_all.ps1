#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Automated setup and test script for Limbo game backend.
.DESCRIPTION
    This script automates the following steps:
    1. Creates a Python virtual environment if missing
    2. Activates the virtual environment
    3. Upgrades pip, setuptools, and wheel
    4. Installs dependencies from requirements.txt
    5. Runs the LUT generator
    6. Runs the test engine
.NOTES
    Requires PowerShell 5.1+ and Python 3.6+
#>

# Strict mode to catch undefined variables and other issues
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# Change to script directory (project root)
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Function to print colored status messages
function Write-Status {
    param (
        [Parameter(Mandatory=$true)]
        [string]$Message,
        
        [Parameter(Mandatory=$false)]
        [string]$Color = "Cyan"
    )
    
    Write-Host "[$((Get-Date).ToString('HH:mm:ss'))] $Message" -ForegroundColor $Color
}

# Main execution block
try {
    Write-Status "Starting Limbo backend setup and tests..."
    
    # Check if virtual environment exists, create if missing
    if (-not (Test-Path ".venv")) {
        Write-Status "Creating virtual environment..."
        python -m venv .venv
        if (-not $?) { throw "Failed to create virtual environment" }
    } else {
        Write-Status "Virtual environment already exists"
    }
    
    # Activate virtual environment
    Write-Status "Activating virtual environment..."
    & .\.venv\Scripts\Activate.ps1
    if (-not $?) { throw "Failed to activate virtual environment" }
    
    # Upgrade pip, setuptools, and wheel
    Write-Status "Upgrading pip, setuptools, and wheel..."
    python -m pip install --upgrade pip setuptools wheel
    if (-not $?) { throw "Failed to upgrade pip, setuptools, and wheel" }
    
    # Install dependencies
    Write-Status "Installing dependencies from requirements.txt..."
    python -m pip install -r requirements.txt
    if (-not $?) { throw "Failed to install dependencies" }
    
    # Run LUT generator
    Write-Status "Generating LUT data..."
    python .\games\limbo\lut_generator.py
    if (-not $?) { throw "Failed to generate LUT data" }
    
    # Run test engine
    Write-Status "Running tests..."
    python .\games\limbo\test_engine.py
    if (-not $?) { throw "Tests failed" }
    
    # Success
    Write-Status "All steps completed successfully!" "Green"
    exit 0
} catch {
    # Error handling
    Write-Status "ERROR: $_" "Red"
    Write-Status "Setup and tests failed" "Red"
    exit 1
}
