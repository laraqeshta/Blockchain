// Import crypto module for hashing
const crypto = require('crypto');

// Import elliptic library for generating keys and signing transactions
const EC = require('elliptic').ec; 
const ec = new EC('secp256k1'); 

//function to calculate SHA256 hash 
function SHA256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

//Transaction Class
class Transaction {
  constructor(fromAddress, toAddress, amount) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.timestamp = Date.now();
  }

  // Calculate a unique hash for the transaction
   calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.timestamp).digest('hex');
  }

  // Sign the transaction using the sender's private key
   signTransaction(signingKey) {
    // Make sure the signing key belongs to the sender
    if (signingKey.getPublic('hex') !== this.fromAddress) {
      throw new Error('You cannot sign transactions for other wallets!');
    }

    // Calculate transaction hash , sign it and store signature in DER format
    const hashTx = this.calculateHash();
    const sig = signingKey.sign(hashTx, 'base64');
    this.signature = sig.toDER('hex');
  }

  // Verify the validity of the transaction
  isValid(){
    // Transactions with no from address are considered valid
    if (this.fromAddress === null) return true;

    // Make sure there is a signature
    if (!this.signature || this.signature.length === 0) {
      throw new Error('No signature in this transaction');
    }
    // get sender public key
    const publicKey = ec.keyFromPublic(this.fromAddress, 'hex');

    // verify the signature
    return publicKey.verify(this.calculateHash(), this.signature);
  }
}

// Block Class
class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.previousHash = previousHash;
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  // Calculate hash of block
   calculateHash() {
    return SHA256(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce).toString();
  }


  // Mine the block
   mineBlock(difficulty) {
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join('0')) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
 
    console.log("Block mined:" + this.hash);
  }

// Check if all transactions in this block are valid
   hasValidTransactions() {
    for (const tx of this.transactions) {
      if (!tx.isValid()) {
        return false;
      }
    }

    return true;
  }

}

// Blockchain Class
class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.miningReward = 100;
  }

  // Create the first block in the blockchain
    createGenesisBlock() {
    return new Block(Date.parse('1-09-2026'), [], '0');
  }

 // Get the latest block in the chain
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // Mine all pending transactions
    minePendingTransactions(miningRewardAddress) {
      const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
      this.pendingTransactions.push(rewardTx);

      const block = new Block(Date.now(), this.pendingTransactions , this.getLatestBlock().hash);
      block.mineBlock(this.difficulty);

      console.log('Block successfully mined!');
      this.chain.push(block);

      this.pendingTransactions =[];
  }

  // Add a transaction to the blockchain
  addTransactions(transaction){

    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('Transaction must include from and to address');
     }

    if (!transaction.isValid()) {
      throw new Error('Cannot add invalid transaction to chain');
    }

    this.pendingTransactions.push(transaction);
  }

 // Get balance of a specific address
     getBalanceOfAddress(address) {
    let balance = 0;

    for (const block of this.chain) {
      for (const trans of block.transactions) {
        if (trans.fromAddress === address) {
          balance -= trans.amount;
        }

        if (trans.toAddress === address) {
          balance += trans.amount;
        }
      }
    }
     return balance;
  }


  // Check if the blockchain is valid
    isChainValid() {
     for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

       if (!currentBlock.hasValidTransactions()) {
        return false;
      }

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (previousBlock.hash !== currentBlock.previousHash) {
        return false;
      }
    }
    return true;
  }
}


// Export classes for use in other files
module.exports.Blockchain = Blockchain;
module.exports.Transaction = Transaction;