// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MerchantPayments {
    event PaymentReceived(
        address indexed payer,
        address indexed merchant,
        address indexed token,
        uint256 amount,
        string paymentRef
    );

    function pay(address merchant, address token, uint256 amount, string calldata paymentRef) external payable {
        require(merchant != address(0), "merchant required");
        require(amount > 0, "amount > 0");

        // Native token payment (token == address(0))
        if (token == address(0)) {
            require(msg.value == amount, "invalid msg.value");
        } else {
            // ERC20 payment
            (bool ok, bytes memory data) = token.call(
                abi.encodeWithSignature("transferFrom(address,address,uint256)", msg.sender, merchant, amount)
            );
            require(ok && (data.length == 0 || abi.decode(data, (bool))), "transferFrom failed");
        }

        emit PaymentReceived(msg.sender, merchant, token, amount, paymentRef);
    }
}
