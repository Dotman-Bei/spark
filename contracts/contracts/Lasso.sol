// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Lasso — protected transfers with an undo window
/// @notice Send tokens (native MON or any ERC-20) into escrow addressed to a
///         recipient. The sender gets a safety window during which they can
///         cancel and pull the funds back — "rope your tokens back before
///         they're gone." After the window closes, the recipient can claim.
/// @dev Native transfers use token == address(0). ERC-20 transfers require the
///      sender to approve this contract for `amount` before calling.
contract Lasso {
    enum Status {
        None,
        Pending,
        Claimed,
        Cancelled
    }

    struct Transfer {
        address sender;
        address recipient;
        address token; // address(0) == native MON
        uint256 amount;
        uint64 unlockTime; // recipient may claim at/after this timestamp
        uint64 createdAt;
        Status status;
        string note; // optional short label, e.g. "rent"
    }

    uint256 public nextId;
    mapping(uint256 => Transfer) public transfers;
    mapping(address => uint256[]) private _sentBy;
    mapping(address => uint256[]) private _receivedBy;

    // --- reentrancy guard ---
    uint256 private _lock = 1;
    modifier nonReentrant() {
        require(_lock == 1, "REENTRANCY");
        _lock = 2;
        _;
        _lock = 1;
    }

    event TransferCreated(
        uint256 indexed id,
        address indexed sender,
        address indexed recipient,
        address token,
        uint256 amount,
        uint64 unlockTime,
        string note
    );
    event TransferCancelled(uint256 indexed id, address indexed sender);
    event TransferClaimed(uint256 indexed id, address indexed recipient);

    error InvalidRecipient();
    error InvalidAmount();
    error NativeAmountMismatch();
    error NativeNotAccepted();
    error NotPending();
    error NotSender();
    error NotRecipient();
    error WindowClosed(); // cancel attempted after unlockTime
    error StillLocked(); // claim attempted before unlockTime
    error TokenTransferFailed();

    /// @notice Create a protected transfer.
    /// @param recipient Who can claim the funds after the window.
    /// @param token ERC-20 token address, or address(0) for native MON.
    /// @param amount Amount to escrow (must equal msg.value for native).
    /// @param delaySeconds Length of the cancel window in seconds.
    /// @param note Optional short label shown in the UI.
    /// @return id The id of the created transfer.
    function createTransfer(
        address recipient,
        address token,
        uint256 amount,
        uint64 delaySeconds,
        string calldata note
    ) external payable nonReentrant returns (uint256 id) {
        if (recipient == address(0) || recipient == msg.sender) revert InvalidRecipient();
        if (amount == 0) revert InvalidAmount();

        if (token == address(0)) {
            if (msg.value != amount) revert NativeAmountMismatch();
        } else {
            if (msg.value != 0) revert NativeNotAccepted();
            _pullERC20(token, msg.sender, amount);
        }

        id = nextId++;
        uint64 unlock = uint64(block.timestamp) + delaySeconds;
        transfers[id] = Transfer({
            sender: msg.sender,
            recipient: recipient,
            token: token,
            amount: amount,
            unlockTime: unlock,
            createdAt: uint64(block.timestamp),
            status: Status.Pending,
            note: note
        });
        _sentBy[msg.sender].push(id);
        _receivedBy[recipient].push(id);

        emit TransferCreated(id, msg.sender, recipient, token, amount, unlock, note);
    }

    /// @notice Cancel a pending transfer and reclaim the funds. Sender only,
    ///         and only while the cancel window is still open.
    function cancel(uint256 id) external nonReentrant {
        Transfer storage t = transfers[id];
        if (t.status != Status.Pending) revert NotPending();
        if (msg.sender != t.sender) revert NotSender();
        if (block.timestamp >= t.unlockTime) revert WindowClosed();

        t.status = Status.Cancelled;
        _payout(t.token, t.sender, t.amount);
        emit TransferCancelled(id, msg.sender);
    }

    /// @notice Claim a pending transfer. Recipient only, and only after the
    ///         cancel window has closed.
    function claim(uint256 id) external nonReentrant {
        Transfer storage t = transfers[id];
        if (t.status != Status.Pending) revert NotPending();
        if (msg.sender != t.recipient) revert NotRecipient();
        if (block.timestamp < t.unlockTime) revert StillLocked();

        t.status = Status.Claimed;
        _payout(t.token, t.recipient, t.amount);
        emit TransferClaimed(id, msg.sender);
    }

    // --- views ---

    function getTransfer(uint256 id) external view returns (Transfer memory) {
        return transfers[id];
    }

    function getSentIds(address user) external view returns (uint256[] memory) {
        return _sentBy[user];
    }

    function getReceivedIds(address user) external view returns (uint256[] memory) {
        return _receivedBy[user];
    }

    /// @notice Return every transfer the user has sent, in one call.
    function getSentTransfers(address user)
        external
        view
        returns (uint256[] memory ids, Transfer[] memory items)
    {
        ids = _sentBy[user];
        items = new Transfer[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            items[i] = transfers[ids[i]];
        }
    }

    /// @notice Return every transfer addressed to the user, in one call.
    function getReceivedTransfers(address user)
        external
        view
        returns (uint256[] memory ids, Transfer[] memory items)
    {
        ids = _receivedBy[user];
        items = new Transfer[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            items[i] = transfers[ids[i]];
        }
    }

    function sentCount(address user) external view returns (uint256) {
        return _sentBy[user].length;
    }

    function receivedCount(address user) external view returns (uint256) {
        return _receivedBy[user].length;
    }

    // --- internal ---

    function _payout(address token, address to, uint256 amount) internal {
        if (token == address(0)) {
            (bool ok, ) = payable(to).call{value: amount}("");
            if (!ok) revert TokenTransferFailed();
        } else {
            _safeERC20Call(
                token,
                abi.encodeWithSelector(IERC20.transfer.selector, to, amount)
            );
        }
    }

    function _pullERC20(address token, address from, uint256 amount) internal {
        _safeERC20Call(
            token,
            abi.encodeWithSelector(IERC20.transferFrom.selector, from, address(this), amount)
        );
    }

    /// @dev Supports tokens that return a bool and tokens that return nothing.
    function _safeERC20Call(address token, bytes memory data) internal {
        (bool ok, bytes memory ret) = token.call(data);
        if (!ok || (ret.length != 0 && !abi.decode(ret, (bool)))) {
            revert TokenTransferFailed();
        }
    }
}

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}
