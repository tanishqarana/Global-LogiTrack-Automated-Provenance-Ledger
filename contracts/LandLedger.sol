// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract LandLedger {
    address public registrar;
    uint256 public totalLands;

    mapping(uint256 => string) public location;
    mapping(uint256 => address) public owner;
    mapping(uint256 => string) public cid;
    mapping(uint256 => bool) public exists;

    mapping(uint256 => address[]) private _hOwn;
    mapping(uint256 => uint256[]) private _hTs;

    event Registered(uint256 indexed id, address indexed to);
    event Transferred(uint256 indexed id, address indexed to);

    constructor() {
        registrar = msg.sender;
    }

    function registerLand(
        uint256 id,
        string calldata loc,
        address own,
        string calldata c
    ) external {
        require(msg.sender == registrar, "!auth");
        require(!exists[id], "dup");
        exists[id] = true;
        location[id] = loc;
        owner[id] = own;
        cid[id] = c;
        _hOwn[id].push(own);
        _hTs[id].push(block.timestamp);
        totalLands++;
        emit Registered(id, own);
    }

    function transferLand(uint256 id, address to) external {
        require(msg.sender == registrar, "!auth");
        require(exists[id], "!found");
        owner[id] = to;
        _hOwn[id].push(to);
        _hTs[id].push(block.timestamp);
        emit Transferred(id, to);
    }

    function getLand(
        uint256 id
    ) external view returns (uint256, string memory, address, string memory) {
        require(exists[id], "!found");
        return (id, location[id], owner[id], cid[id]);
    }

    function historyLength(uint256 id) external view returns (uint256) {
        return _hOwn[id].length;
    }

    function historyAt(
        uint256 id,
        uint256 i
    ) external view returns (address, uint256) {
        return (_hOwn[id][i], _hTs[id][i]);
    }
}
