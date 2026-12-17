# Hebrew Career Interests review

- Public-facing review route: `/career-interests-test`. Private order report: `/career-interests-test/report`.
- Original Hebrew adult activity prompts, six non-normed interest totals, free results, a sample, and an expanded report. The new SKU is ILS 19.90, once, in the existing UgaBuga checkout catalog. No other product's price or checkout flow changes.
- The Career purchase is deliberately disabled: the creation and provider redirect handlers must not accept payment, and the legacy confirmation flow must not release a report. Only enable this new SKU once the provider's independently authenticated confirmation is in place.
- Before activation, verify details with the existing Tranzila account. Use a documented authenticated confirmation method bound to the exact order, merchant, ILS currency and agreed amount. Verify success, failure, cancellation and replay handling in the provider's test environment. Do not put secrets in source control.
- [Tranzila DirectNG hosted checkout documentation](https://docs.tranzila.com/docs/payments-and-billing/iframe-integration-directng) · [Transaction information documentation](https://docs.tranzila.com/docs/reports/track-transaction-data/get-transaction-information)
- Only six scores are needed for an order; do not collect individual responses, send personal data to analytics, or share private order links. Results shown in the sample are fictional.
