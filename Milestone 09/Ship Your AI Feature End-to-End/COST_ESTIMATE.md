# DiffDoctor Cost Estimate

The assignment reference rates are `$0.15` per 1 million input tokens and `$0.60` per 1 million output tokens for `openai/gpt-4o-mini`.

| Calculation | Arithmetic | Result |
|---|---|---:|
| Input | `600 ÷ 1,000,000 × $0.15` | `$0.000090` |
| Output | `400 ÷ 1,000,000 × $0.60` | `$0.000240` |
| Cost per call | `$0.000090 + $0.000240` | `$0.000330` |
| Monthly calls | `100 users × 5 calls/day × 30 days` | `15,000` |
| Monthly model cost | `15,000 × $0.000330` | **`$4.95`** |

The estimate excludes hosting charges and assumes the average request stays within the 600-input/400-output token profile. The 20-request hourly limit caps one visitor at `20 × $0.000330 = $0.0066` of model spend per hour.
