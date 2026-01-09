const { Blockchain, Transaction } = require('./blockchain');

const EC = require('elliptic').ec;
const ec = new EC('secp256k1');


// Create a key pair from an existing private key
const myKey = ec.keyFromPrivate('6f007e1b714f53a3c5ec44eceb4ff4144a7e186fcd6b6afe898ed5a4f1d37f90');

// Get the public key in hex format
const myWalletAddress = myKey.getPublic('hex');

// Create a new instance of Blockchain
let savecoin = new Blockchain();

// Create a new transaction
const tx1 = new Transaction(myWalletAddress, 'public key goes here', 10);

// Sign the transaction with the sender's private key
tx1.signTransaction(myKey);

// Add the signed transaction to the pending transactions in the blockchain
savecoin.addTransactions(tx1);

// Start mining pending transactions
console.log("/n Starting the miner...");
savecoin.minePendingTransactions(myWalletAddress);

// Check the balance of the miner's wallet after mining
console.log("/n Balance of xavier is" , savecoin.getBalanceOfAddress(myWalletAddress));

//Tampering Test by modifying the transaction amount
savecoin.chain[1].transactions[0].amount = 1;

// Check if the blockchain is still valid after tampering
console.log('Is chain valid?', savecoin.isChainValid());
