# Movement-loop and thermal experiments

1440 races, twelve paired seeds for each of five loops × six thermal settings × two circuits × 4/8 players. Both circuits use one lap. All start in gear 3. Bots can now choose gear 5; older suites voluntarily stopped at gear 4, so use this suite’s stack reference rather than old timings.

| Loop | Heat rules | Track | Cars | Finished | Winner cycles | Winner decision windows | Podium cycle gap | Podium window gap | Mean gear | Mean heat | Gear-5 samples % | Overheats |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| stack | current | sprint | 4 | 12/12 | 6.33 | 16.75 | 5.00 | 5.17 | 1.62 | 4.11 | 0.82 | 15 |
| stack | current | sprint | 8 | 12/12 | 6.17 | 15.50 | 3.25 | 3.83 | 1.55 | 4.27 | 0.00 | 21 |
| stack | current | ring | 4 | 12/12 | 20.33 | 33.33 | 4.83 | 4.83 | 1.40 | 4.61 | 0.09 | 8 |
| stack | current | ring | 8 | 12/12 | 19.50 | 37.67 | 4.58 | 4.67 | 1.33 | 4.69 | 0.28 | 32 |
| rolling-path | current | sprint | 4 | 12/12 | 3.00 | 7.83 | 0.58 | 2.17 | 3.19 | 1.58 | 0.00 | 8 |
| rolling-path | current | sprint | 8 | 12/12 | 3.00 | 8.00 | 0.25 | 1.42 | 2.77 | 1.34 | 0.00 | 10 |
| rolling-path | current | ring | 4 | 12/12 | 6.50 | 18.25 | 1.25 | 3.83 | 2.55 | 2.41 | 1.12 | 8 |
| rolling-path | current | ring | 8 | 12/12 | 6.25 | 17.67 | 1.17 | 3.50 | 2.48 | 1.94 | 1.27 | 14 |
| rolling-straight | current | sprint | 4 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 3.00 | 0.00 | 0.00 | 0 |
| rolling-straight | current | sprint | 8 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 2.43 | 0.43 | 0.00 | 0 |
| rolling-straight | current | ring | 4 | 12/12 | 6.00 | 17.00 | 0.00 | 0.00 | 3.00 | 1.33 | 0.00 | 0 |
| rolling-straight | current | ring | 8 | 12/12 | 6.92 | 20.00 | 0.50 | 1.25 | 2.07 | 1.53 | 0.64 | 0 |
| spread-budget | current | sprint | 4 | 12/12 | 4.00 | 11.83 | 1.75 | 4.83 | 2.65 | 2.81 | 1.49 | 15 |
| spread-budget | current | sprint | 8 | 12/12 | 4.00 | 11.92 | 1.75 | 4.92 | 2.53 | 2.14 | 0.63 | 17 |
| spread-budget | current | ring | 4 | 12/12 | 12.08 | 35.58 | 4.17 | 13.00 | 1.97 | 2.98 | 0.68 | 8 |
| spread-budget | current | ring | 8 | 12/12 | 11.92 | 35.17 | 2.67 | 7.50 | 2.11 | 2.38 | 0.67 | 5 |
| rolling-gear | current | sprint | 4 | 12/12 | 3.00 | 7.00 | 0.00 | 1.00 | 3.17 | 0.67 | 0.00 | 0 |
| rolling-gear | current | sprint | 8 | 12/12 | 3.00 | 7.58 | 0.00 | 0.58 | 2.75 | 0.49 | 0.00 | 0 |
| rolling-gear | current | ring | 4 | 12/12 | 5.00 | 13.00 | 2.17 | 7.33 | 2.49 | 1.52 | 4.08 | 0 |
| rolling-gear | current | ring | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 2.23 | 1.38 | 1.99 | 0 |
| stack | reset-only | sprint | 4 | 12/12 | 5.42 | 17.00 | 2.42 | 5.50 | 2.37 | 1.96 | 1.15 | 17 |
| stack | reset-only | sprint | 8 | 12/12 | 5.75 | 16.00 | 1.58 | 4.58 | 2.22 | 1.77 | 0.00 | 20 |
| stack | reset-only | ring | 4 | 12/12 | 13.00 | 36.83 | 1.75 | 5.08 | 2.35 | 2.02 | 0.15 | 9 |
| stack | reset-only | ring | 8 | 12/12 | 12.50 | 40.17 | 2.00 | 6.00 | 2.30 | 1.95 | 0.47 | 38 |
| rolling-path | reset-only | sprint | 4 | 12/12 | 3.00 | 7.83 | 0.58 | 2.17 | 3.19 | 1.48 | 0.00 | 8 |
| rolling-path | reset-only | sprint | 8 | 12/12 | 3.00 | 8.00 | 0.25 | 1.42 | 2.80 | 1.12 | 0.00 | 10 |
| rolling-path | reset-only | ring | 4 | 12/12 | 6.33 | 17.92 | 1.08 | 3.25 | 2.74 | 1.84 | 1.16 | 6 |
| rolling-path | reset-only | ring | 8 | 12/12 | 6.42 | 17.92 | 0.92 | 3.08 | 2.60 | 1.52 | 1.30 | 13 |
| rolling-straight | reset-only | sprint | 4 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 3.00 | 0.00 | 0.00 | 0 |
| rolling-straight | reset-only | sprint | 8 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 2.43 | 0.29 | 0.00 | 0 |
| rolling-straight | reset-only | ring | 4 | 12/12 | 6.00 | 17.00 | 0.00 | 0.00 | 3.00 | 1.33 | 0.00 | 0 |
| rolling-straight | reset-only | ring | 8 | 12/12 | 6.67 | 19.50 | 0.92 | 2.17 | 2.17 | 0.75 | 0.64 | 0 |
| spread-budget | reset-only | sprint | 4 | 12/12 | 4.00 | 11.83 | 1.58 | 4.25 | 2.81 | 2.18 | 1.56 | 15 |
| spread-budget | reset-only | sprint | 8 | 12/12 | 4.00 | 11.92 | 1.75 | 4.58 | 2.68 | 1.64 | 0.65 | 19 |
| spread-budget | reset-only | ring | 4 | 12/12 | 11.00 | 32.00 | 1.33 | 4.08 | 2.53 | 1.80 | 0.69 | 8 |
| spread-budget | reset-only | ring | 8 | 12/12 | 11.33 | 33.08 | 1.25 | 3.75 | 2.43 | 1.60 | 0.75 | 9 |
| rolling-gear | reset-only | sprint | 4 | 12/12 | 3.00 | 7.00 | 0.00 | 1.00 | 3.17 | 0.67 | 0.00 | 0 |
| rolling-gear | reset-only | sprint | 8 | 12/12 | 3.00 | 7.58 | 0.00 | 0.58 | 2.75 | 0.38 | 0.00 | 0 |
| rolling-gear | reset-only | ring | 4 | 12/12 | 5.00 | 13.00 | 2.17 | 7.33 | 2.53 | 0.80 | 4.10 | 0 |
| rolling-gear | reset-only | ring | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 2.26 | 0.68 | 1.98 | 0 |
| stack | cool2-only | sprint | 4 | 12/12 | 5.50 | 17.00 | 4.08 | 6.00 | 1.89 | 3.26 | 0.97 | 18 |
| stack | cool2-only | sprint | 8 | 12/12 | 5.67 | 16.17 | 2.83 | 4.92 | 1.72 | 3.56 | 0.00 | 21 |
| stack | cool2-only | ring | 4 | 12/12 | 13.50 | 33.08 | 7.00 | 7.75 | 1.74 | 3.53 | 0.11 | 6 |
| stack | cool2-only | ring | 8 | 12/12 | 14.92 | 38.58 | 5.83 | 6.75 | 1.49 | 4.00 | 0.27 | 30 |
| rolling-path | cool2-only | sprint | 4 | 12/12 | 3.00 | 7.83 | 0.58 | 2.17 | 3.22 | 1.36 | 0.00 | 8 |
| rolling-path | cool2-only | sprint | 8 | 12/12 | 3.00 | 8.00 | 0.25 | 1.42 | 2.78 | 1.19 | 0.00 | 10 |
| rolling-path | cool2-only | ring | 4 | 12/12 | 6.25 | 17.42 | 0.92 | 2.83 | 2.80 | 1.97 | 1.19 | 10 |
| rolling-path | cool2-only | ring | 8 | 12/12 | 5.83 | 16.58 | 1.50 | 3.92 | 2.65 | 1.69 | 1.44 | 15 |
| rolling-straight | cool2-only | sprint | 4 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 3.00 | 0.00 | 0.00 | 0 |
| rolling-straight | cool2-only | sprint | 8 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 2.43 | 0.43 | 0.00 | 0 |
| rolling-straight | cool2-only | ring | 4 | 12/12 | 6.00 | 17.00 | 0.00 | 0.00 | 3.00 | 1.33 | 0.00 | 0 |
| rolling-straight | cool2-only | ring | 8 | 12/12 | 6.83 | 19.83 | 0.67 | 1.42 | 2.06 | 1.39 | 0.64 | 0 |
| spread-budget | cool2-only | sprint | 4 | 12/12 | 4.00 | 11.83 | 1.42 | 3.42 | 2.90 | 2.09 | 1.58 | 20 |
| spread-budget | cool2-only | sprint | 8 | 12/12 | 4.00 | 11.92 | 1.33 | 3.17 | 2.65 | 1.75 | 0.65 | 21 |
| spread-budget | cool2-only | ring | 4 | 12/12 | 10.50 | 30.83 | 2.08 | 6.92 | 2.48 | 2.01 | 0.67 | 9 |
| spread-budget | cool2-only | ring | 8 | 12/12 | 10.83 | 31.75 | 1.42 | 3.92 | 2.41 | 1.88 | 1.07 | 14 |
| rolling-gear | cool2-only | sprint | 4 | 12/12 | 3.00 | 7.00 | 0.00 | 1.00 | 3.17 | 0.50 | 0.00 | 0 |
| rolling-gear | cool2-only | sprint | 8 | 12/12 | 3.00 | 7.58 | 0.00 | 0.58 | 2.75 | 0.40 | 0.00 | 0 |
| rolling-gear | cool2-only | ring | 4 | 12/12 | 5.00 | 13.00 | 2.17 | 7.33 | 2.49 | 1.39 | 4.08 | 0 |
| rolling-gear | cool2-only | ring | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 2.23 | 1.28 | 1.99 | 0 |
| stack | reset-cool2 | sprint | 4 | 12/12 | 5.42 | 17.00 | 1.83 | 4.33 | 2.39 | 1.83 | 1.21 | 17 |
| stack | reset-cool2 | sprint | 8 | 12/12 | 5.67 | 16.17 | 1.08 | 3.42 | 2.30 | 1.72 | 0.00 | 25 |
| stack | reset-cool2 | ring | 4 | 12/12 | 11.58 | 35.25 | 2.25 | 5.75 | 2.50 | 2.11 | 0.16 | 7 |
| stack | reset-cool2 | ring | 8 | 12/12 | 12.00 | 38.67 | 2.33 | 7.75 | 2.37 | 1.89 | 0.41 | 41 |
| rolling-path | reset-cool2 | sprint | 4 | 12/12 | 3.00 | 7.83 | 0.58 | 2.17 | 3.22 | 1.32 | 0.00 | 8 |
| rolling-path | reset-cool2 | sprint | 8 | 12/12 | 3.00 | 8.00 | 0.25 | 1.42 | 2.82 | 1.03 | 0.00 | 10 |
| rolling-path | reset-cool2 | ring | 4 | 12/12 | 6.08 | 16.83 | 0.83 | 2.75 | 2.93 | 1.76 | 1.24 | 8 |
| rolling-path | reset-cool2 | ring | 8 | 12/12 | 5.83 | 16.58 | 1.33 | 3.50 | 2.75 | 1.50 | 1.46 | 13 |
| rolling-straight | reset-cool2 | sprint | 4 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 3.00 | 0.00 | 0.00 | 0 |
| rolling-straight | reset-cool2 | sprint | 8 | 12/12 | 3.00 | 9.00 | 0.00 | 0.00 | 2.43 | 0.29 | 0.00 | 0 |
| rolling-straight | reset-cool2 | ring | 4 | 12/12 | 6.00 | 17.00 | 0.00 | 0.00 | 3.00 | 1.33 | 0.00 | 0 |
| rolling-straight | reset-cool2 | ring | 8 | 12/12 | 6.58 | 19.25 | 1.00 | 2.42 | 2.15 | 0.68 | 0.64 | 0 |
| spread-budget | reset-cool2 | sprint | 4 | 12/12 | 4.00 | 11.83 | 1.42 | 3.33 | 2.96 | 1.93 | 1.60 | 20 |
| spread-budget | reset-cool2 | sprint | 8 | 12/12 | 4.00 | 11.92 | 1.33 | 3.17 | 2.74 | 1.45 | 0.67 | 21 |
| spread-budget | reset-cool2 | ring | 4 | 12/12 | 10.33 | 29.92 | 1.67 | 5.75 | 2.68 | 1.73 | 0.71 | 9 |
| spread-budget | reset-cool2 | ring | 8 | 12/12 | 10.50 | 30.75 | 1.42 | 4.17 | 2.56 | 1.52 | 1.11 | 17 |
| rolling-gear | reset-cool2 | sprint | 4 | 12/12 | 3.00 | 7.00 | 0.00 | 1.00 | 3.17 | 0.50 | 0.00 | 0 |
| rolling-gear | reset-cool2 | sprint | 8 | 12/12 | 3.00 | 7.58 | 0.00 | 0.58 | 2.75 | 0.29 | 0.00 | 0 |
| rolling-gear | reset-cool2 | ring | 4 | 12/12 | 5.00 | 13.00 | 2.17 | 7.33 | 2.53 | 0.68 | 4.10 | 0 |
| rolling-gear | reset-cool2 | ring | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 2.26 | 0.60 | 1.98 | 0 |
| stack | corner-slow | sprint | 4 | 12/12 | 5.50 | 16.25 | 2.08 | 4.58 | 2.27 | 1.43 | 1.19 | 1 |
| stack | corner-slow | sprint | 8 | 12/12 | 5.83 | 17.50 | 1.67 | 4.75 | 2.20 | 1.37 | 0.13 | 0 |
| stack | corner-slow | ring | 4 | 12/12 | 10.67 | 34.58 | 3.00 | 8.75 | 2.63 | 2.03 | 1.81 | 0 |
| stack | corner-slow | ring | 8 | 11/12 | 11.18 | 36.82 | 2.27 | 7.64 | 2.23 | 1.53 | 0.78 | 10 |
| rolling-path | corner-slow | sprint | 4 | 12/12 | 3.33 | 9.42 | 1.25 | 3.25 | 2.53 | 1.02 | 0.00 | 0 |
| rolling-path | corner-slow | sprint | 8 | 12/12 | 3.58 | 10.00 | 1.42 | 3.75 | 2.26 | 0.72 | 0.00 | 0 |
| rolling-path | corner-slow | ring | 4 | 12/12 | 7.17 | 20.25 | 1.67 | 5.08 | 2.37 | 1.36 | 0.00 | 0 |
| rolling-path | corner-slow | ring | 8 | 12/12 | 7.50 | 21.50 | 1.42 | 4.00 | 2.23 | 1.04 | 0.43 | 0 |
| rolling-straight | corner-slow | sprint | 4 | 12/12 | 4.00 | 10.00 | 0.00 | 0.42 | 2.23 | 0.14 | 0.00 | 0 |
| rolling-straight | corner-slow | sprint | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 1.85 | 0.21 | 0.00 | 0 |
| rolling-straight | corner-slow | ring | 4 | 12/12 | 6.00 | 17.00 | 1.50 | 4.75 | 2.51 | 1.10 | 0.00 | 0 |
| rolling-straight | corner-slow | ring | 8 | 12/12 | 6.00 | 17.25 | 3.17 | 9.25 | 1.86 | 0.50 | 0.80 | 0 |
| spread-budget | corner-slow | sprint | 4 | 12/12 | 5.00 | 14.00 | 1.17 | 3.58 | 2.51 | 1.24 | 0.72 | 0 |
| spread-budget | corner-slow | sprint | 8 | 12/12 | 4.83 | 13.58 | 1.25 | 3.83 | 2.38 | 1.11 | 0.15 | 0 |
| spread-budget | corner-slow | ring | 4 | 12/12 | 10.17 | 29.58 | 1.67 | 5.25 | 2.57 | 1.64 | 0.36 | 0 |
| spread-budget | corner-slow | ring | 8 | 12/12 | 10.00 | 29.08 | 2.67 | 8.42 | 2.41 | 1.34 | 0.77 | 0 |
| rolling-gear | corner-slow | sprint | 4 | 12/12 | 3.00 | 7.00 | 0.00 | 1.00 | 2.50 | 0.50 | 0.00 | 0 |
| rolling-gear | corner-slow | sprint | 8 | 12/12 | 3.00 | 7.00 | 0.00 | 0.42 | 2.42 | 0.38 | 0.00 | 0 |
| rolling-gear | corner-slow | ring | 4 | 12/12 | 4.42 | 12.42 | 0.92 | 2.92 | 2.95 | 0.72 | 4.96 | 0 |
| rolling-gear | corner-slow | ring | 8 | 12/12 | 4.50 | 12.50 | 1.08 | 3.08 | 2.31 | 0.66 | 0.00 | 0 |
| stack | corner-immediate | sprint | 4 | 12/12 | 6.00 | 16.33 | 1.58 | 3.92 | 2.29 | 1.46 | 1.16 | 3 |
| stack | corner-immediate | sprint | 8 | 12/12 | 5.92 | 18.17 | 1.58 | 4.00 | 2.20 | 1.43 | 0.12 | 0 |
| stack | corner-immediate | ring | 4 | 12/12 | 10.75 | 34.50 | 2.92 | 7.58 | 2.62 | 2.04 | 1.80 | 1 |
| stack | corner-immediate | ring | 8 | 10/12 | 11.60 | 37.30 | 3.10 | 9.90 | 2.15 | 1.44 | 0.95 | 2 |
| rolling-path | corner-immediate | sprint | 4 | 12/12 | 3.33 | 9.42 | 1.25 | 3.25 | 2.53 | 1.02 | 0.00 | 0 |
| rolling-path | corner-immediate | sprint | 8 | 12/12 | 3.58 | 10.00 | 1.42 | 3.75 | 2.26 | 0.72 | 0.00 | 0 |
| rolling-path | corner-immediate | ring | 4 | 12/12 | 7.17 | 20.25 | 1.67 | 5.08 | 2.37 | 1.36 | 0.00 | 0 |
| rolling-path | corner-immediate | ring | 8 | 12/12 | 7.50 | 21.50 | 1.42 | 4.00 | 2.23 | 1.04 | 0.43 | 0 |
| rolling-straight | corner-immediate | sprint | 4 | 12/12 | 4.00 | 10.00 | 0.00 | 0.42 | 2.23 | 0.14 | 0.00 | 0 |
| rolling-straight | corner-immediate | sprint | 8 | 12/12 | 4.00 | 11.00 | 1.00 | 2.00 | 1.85 | 0.21 | 0.00 | 0 |
| rolling-straight | corner-immediate | ring | 4 | 12/12 | 6.00 | 17.00 | 1.50 | 4.75 | 2.51 | 1.10 | 0.00 | 0 |
| rolling-straight | corner-immediate | ring | 8 | 12/12 | 6.00 | 17.25 | 3.17 | 9.25 | 1.86 | 0.50 | 0.80 | 0 |
| spread-budget | corner-immediate | sprint | 4 | 12/12 | 5.00 | 14.00 | 1.17 | 3.58 | 2.51 | 1.24 | 0.72 | 0 |
| spread-budget | corner-immediate | sprint | 8 | 12/12 | 4.83 | 13.58 | 1.25 | 3.83 | 2.38 | 1.11 | 0.15 | 0 |
| spread-budget | corner-immediate | ring | 4 | 12/12 | 10.17 | 29.58 | 1.67 | 5.25 | 2.57 | 1.64 | 0.36 | 0 |
| spread-budget | corner-immediate | ring | 8 | 12/12 | 10.00 | 29.08 | 2.67 | 8.42 | 2.41 | 1.34 | 0.77 | 0 |
| rolling-gear | corner-immediate | sprint | 4 | 12/12 | 3.00 | 8.00 | 0.00 | 1.00 | 2.58 | 0.58 | 0.00 | 0 |
| rolling-gear | corner-immediate | sprint | 8 | 12/12 | 3.00 | 8.00 | 0.67 | 1.67 | 2.32 | 0.36 | 0.00 | 0 |
| rolling-gear | corner-immediate | ring | 4 | 12/12 | 5.00 | 13.00 | 0.42 | 2.42 | 2.95 | 0.95 | 0.00 | 0 |
| rolling-gear | corner-immediate | ring | 8 | 12/12 | 5.00 | 13.00 | 1.08 | 4.00 | 2.34 | 0.58 | 1.84 | 0 |

## Exact experimental definitions

- Stack: existing secret whole-round plans, one reveal/action window before each movement card.
- Rolling-path: three movement/action pairs per cycle. Each movement secretly chooses a short route of ceil(gear/2) hexes (gears 1–5 give 1/1/2/2/3). Resolve all routes, then choose actions. No intervening action windows inside that route.
- Rolling-straight: same distances, but choose only Left/Forward/Right once; remaining hexes go straight. Corners at speed require room. No token skipping: every intermediate hex resolves contacts and walls.
- Spread-budget: three movement/action pairs, gear hexes distributed deterministically across them (gear 1: 0/0/1; gear 3: 1/1/1; gear 5: 1/2/2). Preserves base gear-distance ratio but necessarily leaves slow cars stationary on some pulses.
- Post-movement actions: Boost and Draft move immediately; Swerve rotates the car for its next movement; Brake cancels its next movement. These differ from pre-movement crash prevention in Stack, and cannot undo a resolved collision. Draft range and target are checked/locked from the actual post-movement board.
- Current heat: existing turn heat at gears 4–5, +1 upshift, −1 voluntary downshift. Reset-cool2: gear 1 has zero heat, −2 voluntary downshift; turn heat retained. Corner-slow: reset-cool2 plus every actual directional movement after the first per cycle drops one gear immediately, affecting later commitments/next-cycle plan size; existing high-gear turn heat removed to avoid double punishment. It does not truncate an already committed short route/stack.
- Gear-1 reset means no retained action heat at gear 1, and reaching gear 1 clears heat. This is an explicit interpretation of “regardless.” Forced downshifts retain existing no-cooling behavior unless they reach gear 1.
- Clean no-collision programming still chooses paths accurately. Rolling-straight is the stronger steering restriction; rolling-path alone changes reaction cadence, not the ability to plan safe corners.
- Cycles are not equal time units across loops: rolling-path/straight often cover more ground per cycle than Stack. Decision windows and podium window gaps are reported alongside cycles. Gear/heat sampled at cycle start, including trailing cars until finish.
- Greedy bots are adapted for post-movement actions but are not expert drivers. No statistical significance claim from twelve seeds. Action-only Swerve pays heat but is not counted as a directional movement card for corner downshifts; test that interpretation separately if adopting it.
- All prior simulation collision/Draft rules retained, including harmless all-gear-1 contact, blocked upshifts while sharing and connected-contact grouping. No browser changes.

Reproduce with node loop-speed-suite.mjs. Raw traces for cutoff races are saved.

## Additional variants and timing cautions

- Rolling-gear: one steering choice then straight movement equal to gear (1/2/3/4/5 hexes), with the same three movement/action pairs per cycle. Each gear now has a distinct movement distance. This directly tests the full-speed-through-corners concern.
- Reset-only and cool2-only isolate gear-1 heat clearing and stronger voluntary downshift cooling. Corner-immediate uses corner-slow rules but caps remaining current movement by the reduced gear, potentially canceling committed cards.
- The 1/1/2/2/3 speed-band modes make gears 2 and 4 transitional gears with no immediate distance increase. That is a design limitation, not proof those gear values are balanced.
- “Winner decision windows” counts the movement/action pair index at finish, including the movement choice of a final pair even if its subsequent action window never occurs. It is not a stopwatch estimate or a count of individual players’ card submissions.
- Several rigid-path cohorts finish in exact ties because identical bots on a symmetric track follow similar lines. Do not treat zero podium spread as a guaranteed engaging race.

## Interpretation and next prototype

1,437 of 1,440 fields finished. All 1,152 rolling-loop fields finished; the three cutoffs occurred in the original stack loop with corner slowdown on the eight-car Ring, seeds 105801 (both slowdown timings) and 105810 (immediate timing). Full states/traces are saved in unresolved.json. Twelve targeted engine checks pass, saved in checks.json.

The next prototype worth testing is a single steering card followed by movement equal to gear, then a secret action window, repeated three times before cleanup. This makes speed a short, visible commitment and preserves distinct movement for all five gears. With gear-1 reset and two-point downshift cooling, winners took about 7–8 movement/action pairs on Sprint and 11–13 on Ring. With the additional repeated-turn gear loss, the four/eight-car Ring podium gap averaged 0.92/1.08 cycles, with all twelve fields per cohort within two cycles. Sprint often tied; that is evidence of symmetry and identical bot policy, not a guarantee of fun or fair human outcomes.

Flexible short paths also performed well (about 8 pairs on Sprint, 17 on Ring with reset-cool2), but they leave precise preplanned cornering intact. Spread-budget preserves gear-distance proportions at the cost of stationary low-speed pulses and bookkeeping. The compressed stride mapping also looks close, but its duplicated speed bands weaken the meaning of individual gear shifts.

Gear-1 heat clearing is important independently of the loop: four-car Ring stack winner cycles fell from 20.33 to 13.00 with reset-only. Two-point cooling alone shortened those races to 13.50 but widened the mean podium gap from 4.83 to 7.00; stronger cooling is not automatically a catch-up mechanism. Together reset and cooling gave 11.58 winner cycles and 2.25 podium spread. Decision-pair counts changed much less, so fewer cycles do not alone establish shorter tabletop play time.

Repeated-turn slowdown creates speed changes but was not uniformly superior. Keep it as an A/B option, especially when comparing the full-gear stride, rather than automatically adding both turn heat and gear loss. The tested corner variants replace turn heat; they do not charge both. Post-movement Swerve currently does not consume a counted directional-turn card, which remains an explicit rules choice if this loop is adopted.

No playable loop was replaced by these tests. Important next design choice: actions after actual movement can affect the next movement or add movement, but cannot prevent a collision already resolved. If keeping crash-prevention reactions is central, test direction reveal → secret action → resolve the entire stride instead. That ordering has not been simulated here as a rolling variant.
