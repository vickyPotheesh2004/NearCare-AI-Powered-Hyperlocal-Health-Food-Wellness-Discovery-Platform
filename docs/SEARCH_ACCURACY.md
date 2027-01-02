# Search accuracy

The backend request remains the canonical search contract: query, optional
explicit category, location, radius, open-now flag, sort and limit. Deterministic
intent parsing resolves category and radius, while explicit controls take
precedence. The frontend synchronizes selected category with the effective
backend response and updates the query through the existing search flow.

Pharmacy classification is conservative. A provider row is included in a strict
pharmacy response only when its returned category list contains
`healthcare.pharmacy`. A diagnostic row with only `commercial.health_and_beauty`
is excluded and counted in a warning. Names are not used as proof of category.

Straight-line distance is calculated from the selected search origin with the
existing Haversine implementation. It is not presented as driving distance.
Unknown hours, ratings and other provider fields remain unknown; open-now does
not treat unknown hours as open.
