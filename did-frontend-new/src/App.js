// src/App.js
import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import DIDContractABI from "./DIDContractABI.json";

const DID_CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

function App() {
  const [currentAccount, setCurrentAccount] = useState(null);
  const [did, setDid] = useState("");
  const [metadata, setMetadata] = useState("");
  const [resolvedData, setResolvedData] = useState(null);

  // Connect to MetaMask wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setCurrentAccount(accounts[0]);
      } catch (error) {
        console.error("Wallet connection failed:", error);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  // Register DID
  const registerDID = async () => {
    if (!did || !metadata) return alert("Please provide DID and metadata.");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(DID_CONTRACT_ADDRESS, DIDContractABI, signer);

    try {
      const tx = await contract.registerDID(did, metadata);
      await tx.wait();
      alert("DID Registered Successfully!");
    } catch (error) {
      console.error("Error registering DID:", error);
    }
  };

  // Resolve DID
  const resolveDID = async () => {
    if (!did) return alert("Please provide a DID to resolve.");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const contract = new ethers.Contract(DID_CONTRACT_ADDRESS, DIDContractABI, provider);

    try {
      const data = await contract.resolveDID(did);
      setResolvedData({
        metadata: data.metadata,
        owner: data.owner,
        valid: data.valid
      });
    } catch (error) {
      console.error("Error resolving DID:", error);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>Decentralized Identity (DID) System</h1>

      {!currentAccount ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <p>Connected as: {currentAccount}</p>
      )}

      <hr />

      <h2>Register DID</h2>
      <input
        type="text"
        placeholder="Enter DID"
        value={did}
        onChange={(e) => setDid(e.target.value)}
        style={{ width: "300px", marginRight: "10px" }}
      />
      <input
        type="text"
        placeholder="Enter Metadata"
        value={metadata}
        onChange={(e) => setMetadata(e.target.value)}
        style={{ width: "300px", marginRight: "10px" }}
      />
      <button onClick={registerDID}>Register</button>

      <hr />

      <h2>Resolve DID</h2>
      <input
        type="text"
        placeholder="Enter DID"
        value={did}
        onChange={(e) => setDid(e.target.value)}
        style={{ width: "300px", marginRight: "10px" }}
      />
      <button onClick={resolveDID}>Resolve</button>

      {resolvedData && (
        <div style={{ marginTop: "20px" }}>
          <p><strong>Metadata:</strong> {resolvedData.metadata}</p>
          <p><strong>Owner:</strong> {resolvedData.owner}</p>
          <p><strong>Valid:</strong> {resolvedData.valid ? "Yes" : "No"}</p>
        </div>
      )}
    </div>
  );
}

export default App;
