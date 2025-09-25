const express = require('express');
const { ethers } = require('ethers');
const multer = require('multer');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

// Configure blockchain connection
const provider = new ethers.JsonRpcProvider('http://localhost:8545'); // Hardhat local node
const privateKey = process.env.PRIVATE_KEY; // Deployer private key
const wallet = new ethers.Wallet(privateKey, provider);

// Contract ABI and address (update after deployment)
const contractABI = require('../blockchain/artifacts/contracts/CarbonCreditNFT.sol/CarbonCreditNFT.json').abi;
const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS"; // Update after deployment
const contract = new ethers.Contract(contractAddress, contractABI, wallet);

// Document upload configuration
const upload = multer({ storage: multer.memoryStorage() });

// API Routes
app.post('/api/verify-entity', async (req, res) => {
    try {
        const { entityAddress } = req.body;
        const tx = await contract.verifyEntity(entityAddress, true);
        await tx.wait();
        
        res.json({ success: true, transactionHash: tx.hash });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/upload-document', upload.single('document'), (req, res) => {
    try {
        const fileBuffer = req.file.buffer;
        const documentHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
        
        // In production, save to IPFS and return CID
        res.json({ 
            success: true, 
            documentHash: documentHash,
            message: 'Document hash generated successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/mint-credit', async (req, res) => {
    try {
        const { to, carbonAmount, projectType, documentHash, tokenURI } = req.body;
        
        const tx = await contract.mintCarbonCredit(
            to, 
            carbonAmount, 
            projectType, 
            documentHash, 
            tokenURI
        );
        await tx.wait();
        
        res.json({ success: true, transactionHash: tx.hash });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/trade-credit', async (req, res) => {
    try {
        const { tokenId, from, to, privateKey } = req.body;
        
        // Create wallet from user's private key for signing
        const userWallet = new ethers.Wallet(privateKey, provider);
        const userContract = contract.connect(userWallet);
        
        const tx = await userContract.tradeCredit(tokenId, to);
        await tx.wait();
        
        res.json({ success: true, transactionHash: tx.hash });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/credit-details/:tokenId', async (req, res) => {
    try {
        const tokenId = req.params.tokenId;
        const details = await contract.getCreditDetails(tokenId);
        
        res.json({ success: true, creditDetails: details });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});