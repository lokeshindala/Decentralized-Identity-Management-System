// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleDIDRegistry {
    // Structure to hold DID data: owner, metadata (DID Document pointer), and validity status
    struct DIDInfo {
        address owner;
        string metadata;
        bool revoked;
    }

    mapping(string => DIDInfo) private dids;

    // Events for off-chain indexing
    event DIDRegistered(string indexed did, string metadata, address indexed owner);
    event DIDUpdated(string indexed did, string newMetadata, address indexed owner);
    event DIDRevoked(string indexed did, address indexed owner);

    // Custom Errors for cleaner transaction reverts
    error NotOwner();
    error DIDNotRegistered();

    // 1. Core registration function
    function registerDID(string memory did, string memory metadata) public {
        // Prevent re-registration by a different user
        require(dids[did].owner == address(0), "DID already registered");

        dids[did] = DIDInfo(msg.sender, metadata, false);

        emit DIDRegistered(did, metadata, msg.sender);
    }

    // 2. Allows owner to update metadata (DID Document Hash)
    function updateDID(string memory did, string memory newMetadata) public {
        DIDInfo storage info = dids[did];
        if (info.owner == address(0)) revert DIDNotRegistered();
        if (info.owner != msg.sender) revert NotOwner();

        info.metadata = newMetadata;
        emit DIDUpdated(did, newMetadata, msg.sender);
    }

    // 3. Allows owner to revoke the DID
    function revokeDID(string memory did) public {
        DIDInfo storage info = dids[did];
        if (info.owner == address(0)) revert DIDNotRegistered();
        if (info.owner != msg.sender) revert NotOwner();

        info.revoked = true;
        emit DIDRevoked(did, msg.sender);
    }

    // 4. Core resolution function (Used by Verifiers)
    function resolveDID(string memory did) 
        public 
        view 
        returns (string memory metadata, address owner, bool valid) 
    {
        DIDInfo storage info = dids[did];
        // Validity is true only if not revoked AND registered (owner != address(0))
        return (info.metadata, info.owner, !info.revoked && info.owner != address(0));
    }

    // Helper views
    function getMetadata(string memory did) public view returns (string memory) {
        return dids[did].metadata;
    }

    function getOwner(string memory did) public view returns (address) {
        return dids[did].owner;
    }

    function isValid(string memory did) public view returns (bool) {
        DIDInfo storage info = dids[did];
        return !info.revoked && info.owner != address(0);
    }
}