// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title Vortyx Items
/// @notice In-game items for Vortyx games, starting with Core Defense.
///         Badges are soulbound (they stay with the wallet that earned them);
///         skins can be transferred or traded.
/// @dev Testnet version. Claims are open: the game decides when a player has
///      earned an item, but the contract does not verify gameplay. Before any
///      mainnet release, claims must be gated by a signed proof from a game server.
contract VortyxItems is ERC1155, Ownable {
    using Strings for uint256;

    struct Item {
        bool exists;
        bool open;        // can be claimed right now
        bool soulbound;   // cannot be transferred after mint
        uint32 maxSupply; // 0 means no cap
        uint32 minted;
    }

    string public constant name = "Vortyx Items";
    string public constant symbol = "VXI";

    mapping(uint256 => Item) public items;
    mapping(uint256 => mapping(address => bool)) public claimed;

    event ItemConfigured(uint256 indexed id, bool open, bool soulbound, uint32 maxSupply);
    event Claimed(address indexed player, uint256 indexed id);

    error UnknownItem(uint256 id);
    error ClaimClosed(uint256 id);
    error AlreadyClaimed(uint256 id);
    error SoldOut(uint256 id);
    error SoulboundItem(uint256 id);

    /// @param baseURI_ Folder that holds `<id>.json` metadata files, ending with a slash.
    /// @param owner_   Account allowed to configure items and update the metadata URI.
    constructor(string memory baseURI_, address owner_) ERC1155(baseURI_) Ownable(owner_) {
        // Core Defense launch set
        _configure(1, true, true, 0);  // Pilot badge: finish a first run
        _configure(2, true, true, 0);  // Level 5 badge
        _configure(3, true, true, 0);  // Level 10 badge
        _configure(4, true, false, 0); // Ember Wing skin: score 5,000 in one run
        _configure(5, true, false, 0); // Void Wing skin: trigger Overdrive 3 times in one run
    }

    // ------------------------------------------------------------------ player

    /// @notice Claim one copy of an item. Each wallet can claim each item once.
    function claim(uint256 id) external {
        Item storage it = items[id];
        if (!it.exists) revert UnknownItem(id);
        if (!it.open) revert ClaimClosed(id);
        if (claimed[id][msg.sender]) revert AlreadyClaimed(id);
        if (it.maxSupply != 0 && it.minted >= it.maxSupply) revert SoldOut(id);

        claimed[id][msg.sender] = true;
        unchecked { it.minted += 1; }
        _mint(msg.sender, id, 1, "");
        emit Claimed(msg.sender, id);
    }

    // ------------------------------------------------------------------- owner

    function configureItem(uint256 id, bool open, bool soulbound, uint32 maxSupply) external onlyOwner {
        _configure(id, open, soulbound, maxSupply);
    }

    function setURI(string calldata baseURI_) external onlyOwner {
        _setURI(baseURI_);
    }

    // -------------------------------------------------------------------- view

    /// @notice Metadata location for an item, for example `https://.../items/4.json`.
    function uri(uint256 id) public view override returns (string memory) {
        return string.concat(super.uri(id), id.toString(), ".json");
    }

    // ---------------------------------------------------------------- internal

    function _configure(uint256 id, bool open, bool soulbound, uint32 maxSupply) internal {
        Item storage it = items[id];
        it.exists = true;
        it.open = open;
        it.soulbound = soulbound;
        it.maxSupply = maxSupply;
        emit ItemConfigured(id, open, soulbound, maxSupply);
    }

    function _update(address from, address to, uint256[] memory ids, uint256[] memory values) internal override {
        if (from != address(0) && to != address(0)) {
            for (uint256 i = 0; i < ids.length; i++) {
                if (items[ids[i]].soulbound) revert SoulboundItem(ids[i]);
            }
        }
        super._update(from, to, ids, values);
    }
}
