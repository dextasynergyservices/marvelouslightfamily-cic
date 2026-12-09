UPDATE services
SET detail_sections_json = jsonb_set(detail_sections_json, '{vacancy}', '{
 "status":"open", "title":"SEND Support Worker", "summary":"",
 "email":"enquiries@marvellouslightfamilycic.org.uk", "subject":"SEND Support Worker Application"
}'::jsonb)
WHERE slug = 'send-support-staff' AND NOT (detail_sections_json ? 'vacancy');
--> statement-breakpoint
UPDATE navigation_config AS nav
SET footer_columns_json = jsonb_set(
 nav.footer_columns_json,
 ARRAY[(target.position - 1)::text, 'links'],
 (nav.footer_columns_json -> (target.position - 1)::int -> 'links') ||
 '[{"label":"Work With Us","href":"/services/send-support-staff#work-with-us"}]'::jsonb
)
FROM (
 SELECT n.key, c.position
 FROM navigation_config n
 CROSS JOIN LATERAL jsonb_array_elements(n.footer_columns_json) WITH ORDINALITY AS c(col, position)
 WHERE n.key = 'footer'
 ORDER BY (c.col ->> 'id' = 'col-explore') DESC NULLS LAST, (c.position = 2) DESC, c.position
 LIMIT 1
) target
WHERE nav.key = target.key AND NOT nav.footer_columns_json @>
 '[{"links":[{"href":"/services/send-support-staff#work-with-us"}]}]'::jsonb;
