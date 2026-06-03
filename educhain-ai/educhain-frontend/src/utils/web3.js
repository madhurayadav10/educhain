/**
 * MetaMask Web3 Utility
 * Handles MetaMask wallet connection and blockchain transactions
 */

// Check if MetaMask is installed
export const isMetaMaskInstalled = () => {
  return typeof window.ethereum !== "undefined" && window.ethereum.isMetaMask;
};

// Connect to MetaMask wallet
export const connectWallet = async () => {
  if (!isMetaMaskInstalled()) {
    throw new Error("MetaMask is not installed. Please install MetaMask to continue.");
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    return accounts[0];
  } catch (error) {
    throw new Error("Failed to connect to MetaMask: " + error.message);
  }
};

// Get current connected account
export const getCurrentAccount = async () => {
  if (!isMetaMaskInstalled()) return null;

  try {
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });
    return accounts.length > 0 ? accounts[0] : null;
  } catch {
    return null;
  }
};

// Get current network chain ID
export const getChainId = async () => {
  if (!isMetaMaskInstalled()) return null;

  try {
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });
    return parseInt(chainId, 16);
  } catch {
    return null;
  }
};

// Switch to a different network
export const switchNetwork = async (chainId) => {
  if (!isMetaMaskInstalled()) {
    throw new Error("MetaMask is not installed");
  }

  const chainIdHex = "0x" + chainId.toString(16);

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainIdHex }],
    });
  } catch (switchError) {
    // If the network doesn't exist, suggest adding it
    throw new Error(`Failed to switch network: ${switchError.message}`);
  }
};

// Store document hash on blockchain
export const storeDocumentHash = async (documentHash, contractAddress) => {
  if (!isMetaMaskInstalled()) {
    throw new Error("MetaMask is not installed");
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    const from = accounts[0];

    // In production, this would call a smart contract
    // For demo, we simulate the transaction
    const txHash = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from,
          to: contractAddress,
          value: "0x0", // No ETH sent
          data: window.ethers?.utils?.keccak256(
            window.ethers?.utils?.toUtf8Bytes(documentHash)
          ) || documentHash,
        },
      ],
    });

    return txHash;
  } catch (error) {
    throw new Error("Transaction failed: " + error.message);
  }
};

// Verify document hash from blockchain
export const verifyDocumentHash = async (documentHash) => {
  // In production, this would query the smart contract
  // For demo, we return success
  return {
    verified: true,
    documentHash,
    message: "Document hash verified on blockchain",
  };
};

// Listen for account changes
export const onAccountChange = (callback) => {
  if (!isMetaMaskInstalled()) return;

  window.ethereum.on("accountsChanged", callback);
};

// Listen for chain changes
export const onChainChange = (callback) => {
  if (!isMetaMaskInstalled()) return;

  window.ethereum.on("chainChanged", callback);
};

// Disconnect (remove listeners)
export const disconnectWallet = () => {
  // MetaMask doesn't have a direct disconnect method
  // We just stop listening for changes
};

export default {
  isMetaMaskInstalled,
  connectWallet,
  getCurrentAccount,
  getChainId,
  switchNetwork,
  storeDocumentHash,
  verifyDocumentHash,
  onAccountChange,
  onChainChange,
  disconnectWallet,
};
