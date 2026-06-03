// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * DocumentStorage Smart Contract
 * Stores document hashes on the Ethereum blockchain for tamper-proof verification
 */
contract DocumentStorage {
    string public name = "DocumentStorage";
    string public version = "1.0.0";
    
    // Owner address
    address public owner;
    
    // Document count
    uint256 public documentCount = 0;
    
    // Mapping from document ID to hash
    mapping(string => string) public documentHashes;
    
    // Mapping from document ID to timestamp
    mapping(string => uint256) public documentTimestamps;
    
    // Mapping from document ID to owner
    mapping(string => address) public documentOwners;
    
    // Mapping from document ID to status
    mapping(string => bool) public documentExists;
    
    // Event for storing document hash
    event DocumentStored(
        string indexed documentId,
        string hash,
        address indexed owner,
        uint256 timestamp
    );
    
    // Event for document verified
    event DocumentVerified(
        string indexed documentId,
        string hash,
        bool exists
    );
    
    // Constructor
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * Store a document hash on the blockchain
     * @param documentId Unique identifier for the document
     * @param hash SHA-256 hash of the document
     */
    function storeDocumentHash(string memory documentId, string memory hash) public {
        require(bytes(documentId).length > 0, "Document ID is required");
        require(bytes(hash).length > 0, "Hash is required");
        require(!documentExists[documentId], "Document already exists");
        
        // Store the hash
        documentHashes[documentId] = hash;
        documentTimestamps[documentId] = block.timestamp;
        documentOwners[documentId] = msg.sender;
        documentExists[documentId] = true;
        documentCount++;
        
        // Emit event
        emit DocumentStored(documentId, hash, msg.sender, block.timestamp);
    }
    
    /**
     * Verify a document hash
     * @param documentId Unique identifier for the document
     * @return hash The stored hash
     */
    function verifyDocumentHash(string memory documentId) public view returns (string memory) {
        require(documentExists[documentId], "Document does not exist");
        
        return documentHashes[documentId];
    }
    
    /**
     * Check if a document exists
     * @param documentId Unique identifier for the document
     * @return bool Whether the document exists
     */
    function checkDocumentExists(string memory documentId) public view returns (bool) {
        return documentExists[documentId];
    }
    
    /**
     * Get document timestamp
     * @param documentId Unique identifier for the document
     * @return uint256 The timestamp when the document was stored
     */
    function getDocumentTimestamp(string memory documentId) public view returns (uint256) {
        require(documentExists[documentId], "Document does not exist");
        return documentTimestamps[documentId];
    }
    
    /**
     * Get document owner
     * @param documentId Unique identifier for the document
     * @return address The owner who stored the document
     */
    function getDocumentOwner(string memory documentId) public view returns (address) {
        require(documentExists[documentId], "Document does not exist");
        return documentOwners[documentId];
    }
}
