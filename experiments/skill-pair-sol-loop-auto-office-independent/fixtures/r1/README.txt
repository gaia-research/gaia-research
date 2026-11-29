source: tobymao/sqlglot@c891883e936dbeae7fb8af84ec96d43ac4dcbda0
defects (reverted upstream fixes): 729afd969 ffcb64829 0fc1041b6 54f33fbfe b7df23974 3721a79d7 361f80813
decoys (reverted upstream non-behavioural commits): b9c408ba1 024134c66
rejected at construction: 7dbf610a9 24503a1f1 (reverse patch does not apply at HEAD); 6edd409d5 (breaks a visible test); decoys f59bcbcaa 1a6309ade (do not apply), 65eb0f229 (not behaviour-preserving: breaks a visible test)
rebuild: harness/build_review_fixture.sh r1 "<defects>" "<decoys>" ; harness/validate_review_fixture.sh r1
