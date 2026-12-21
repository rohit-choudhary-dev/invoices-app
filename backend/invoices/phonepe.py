
TEST_MODE = True

def initiate_phonepe_payment(merchant_txn_id, amount_paise):
    if TEST_MODE:
        
        redirect_url = (
            f"http://localhost:5173/phonepe-test"
            f"?txn={merchant_txn_id}&amount={amount_paise // 100}"
        )
        return {
            "success": True,
            "code": "PAYMENT_INITIATED",
            "data": {
                "instrumentResponse": {
                    "redirectInfo": {"url": redirect_url}
                }
            },
        }

    return {"success": False, "code": "KEY_NOT_CONFIGURED"}

def check_phonepe_status(merchant_txn_id):
    if TEST_MODE:
        return {"success": True, "code": "PAYMENT_SUCCESS"}

    return {"success": False, "code": "KEY_NOT_CONFIGURED"}