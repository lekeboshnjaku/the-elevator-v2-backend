
// This service simulates a secure RGS (Remote Game Server) API client.
// In a real application, the mock logic inside the methods would be replaced
// with actual `fetch` calls to the Stake Engine endpoints.

import { HOUSE_EDGE, MAX_MULTIPLIER, INITIAL_BALANCE } from '../constants';
import { CurrencyConfig, ApiError } from '../types';

// --- Cryptography Helpers (would also exist on a real server) ---
const generateRandomString = (length: number): string => {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

const sha256 = async (message: string): Promise<string> => {
    const data = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const hmac_sha256 = async (key: string, message: string): Promise<string> => {
    const keyData = new TextEncoder().encode(key);
    const messageData = new TextEncoder().encode(message);
    const cryptoKey = await crypto.subtle.importKey(
        'raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, messageData);
    const hashArray = Array.from(new Uint8Array(signatureBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const hashToFloat = (hexHash: string): number => {
    const fourBytes = hexHash.substring(0, 8);
    const value = parseInt(fourBytes, 16);
    return value / 0x100000000;
};

// Helper to simulate network latency
const mockDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


// --- Interfaces for API calls ---
interface AuthenticateResponse {
    balance: number;
    serverSeedHash: string;
    nonce: number;
    currencyConfig: CurrencyConfig;
    minBet: number;
    maxBet: number;
    minStep: number;
}

interface PlayRequest {
    betAmount: number;
    targetMultiplier: number;
    clientSeed: string;
    nonce: number;
    isInstantBet?: boolean;
}

interface PlayResponse {
    multiplier: number;
    isWin: boolean;
    newBalance: number;
    winAmount: number;
    serverSeed: string; // Revealed seed
}


class RgsApiClient {
    // Authoritative server state (for simulation purposes)
    private balance: number;
    private activeServerSeed: string;
    private serverSeedHash: string | null = null; // Can be null until first needed
    private nonce: number;
    private authToken: string | null = null;
    private rgsUrl: string | null = null;

    constructor() {
        this.balance = INITIAL_BALANCE;
        this.activeServerSeed = generateRandomString(32);
        this.nonce = 0;
    }
    
    public initialize(authToken: string, rgsUrl: string) {
        this.authToken = authToken;
        this.rgsUrl = rgsUrl;
        console.log(`RGS API Client initialized for session. RGS URL: ${this.rgsUrl}`);
    }

    public async authenticate(): Promise<AuthenticateResponse> {
        if (!this.authToken || !this.rgsUrl) {
            throw new ApiError("API client not initialized. An auth token and RGS URL are required.", 401);
        }
        // In a real implementation:
        // const response = await fetch(`${this.rgsUrl}/authenticate`, { headers: { Authorization: `Bearer ${this.authToken}` }});
        return this.mockAuthenticate();
    }

    private async mockAuthenticate(): Promise<AuthenticateResponse> {
        // Simulate network latency for initial load, making the loading screen visible longer.
        await mockDelay(Math.random() * 1200 + 800); // 0.8s to 2.0s delay

        // Lazy-initialize the seed hash only when it's first requested.
        // This ensures the async operation is properly awaited.
        if (this.serverSeedHash === null) {
            this.serverSeedHash = await sha256(this.activeServerSeed);
        }
        return {
            balance: this.balance,
            serverSeedHash: this.serverSeedHash,
            nonce: this.nonce,
            currencyConfig: { symbol: '$', prefix: true },
            minBet: 0.01,
            maxBet: 1000.00,
            minStep: 0.01,
        };
    }

    public async play(request: PlayRequest): Promise<PlayResponse> {
        if (!this.authToken || !this.rgsUrl) {
            throw new ApiError("API client not initialized.", 401);
        }
        // In a real implementation:
        // const response = await fetch(`${this.rgsUrl}/play`, { method: 'POST', body: JSON.stringify(request), ... });
        return this.mockPlay(request);
    }
    
    private async mockPlay(request: PlayRequest): Promise<PlayResponse> {
        // Simulate shorter network latency for subsequent game actions.
        await mockDelay(Math.random() * 200 + 100); // 0.1s to 0.3s delay

        if (request.betAmount > this.balance) throw new ApiError("Insufficient funds", 402);
        if (request.nonce !== this.nonce) throw new ApiError("Nonce mismatch. Please refresh", 409);

        this.balance -= request.betAmount;
        const message = `${request.clientSeed}:${request.nonce}`;
        const hmac = await hmac_sha256(this.activeServerSeed, message);
        const randomValue = hashToFloat(hmac);
        const multiplier = this.calculateResultMultiplier(randomValue);
        const isWin = multiplier >= request.targetMultiplier;
        let winAmount = 0;
        if (isWin) {
            winAmount = request.betAmount * request.targetMultiplier;
            this.balance += winAmount;
        }

        const response: PlayResponse = {
            multiplier, isWin, newBalance: this.balance, winAmount, serverSeed: this.activeServerSeed,
        };
        this.nonce++;
        return response;
    }

    private calculateResultMultiplier(randomValue: number): number {
        if (randomValue === 0) return MAX_MULTIPLIER;
        const multiplier = (1 - HOUSE_EDGE) / randomValue;
        const result = Math.floor(multiplier * 100) / 100;
        return Math.min(Math.max(1.00, result), MAX_MULTIPLIER);
    };
    
    public async rotateServerSeed(): Promise<{ newServerSeedHash: string; newNonce: number }> {
        // In a real implementation:
        // const response = await fetch(`${this.rgsUrl}/rotate-seed`, { method: 'POST', ... });
        await mockDelay(Math.random() * 400 + 200); // 0.2s to 0.6s delay
        this.activeServerSeed = generateRandomString(32);
        this.serverSeedHash = await sha256(this.activeServerSeed);
        this.nonce = 0;
        return { newServerSeedHash: this.serverSeedHash, newNonce: this.nonce };
    }

    public generateClientSeed(): string {
        return generateRandomString(16);
    }
}

export const rgsApiService = new RgsApiClient();
