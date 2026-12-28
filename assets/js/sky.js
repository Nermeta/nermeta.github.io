/* The night sky behind every page: real stars and constellations, as they stand right now by the visitor's clock,
   seen from roughly the visitor's part of the world (worked out from their time zone, so nothing is asked or sent).
   chat.js loads this after the page has finished. The sky drifts as slowly
   as the real one, so it is only redrawn every 10 seconds.
   Star data: d3-celestial, copyright (c) 2015 Olaf Frohn, BSD license. Licence text: scripts/d3-celestial-LICENSE.txt. Packed by scripts/build-sky.js. */
(() => {
  /* data */
  const STARS = 'JANBAIiGoHTBTaMTjFMMY025MHC4LNG_uiNKNQ7PCLF1QH5RUQSwFRRadxkSQmEySGIy7TR5OBUV_LTUKWU-VenqvVREFZWbl4CWTjFMXNhSIXJTq2YKG1qZQsl2ZXapaZHOxIZHQVFZMTDnZHePyadhHpaHkvpaK4HlaRNZ8aEi43aYip4aOwa-aJhrTbSZYwbLKlbbXfoXbH_3_bWajvbI1y6bLqGRbbPF6cDYf3cIgszcMnOdcC1UKcNxzhcA-MzcZOrUcS0JicAMVKdBjWVdHuuSdTzdLdeSHqdXcyOdEL3RdCwXhdPwyldBQ6ydQ7HTeKwI5eMYldeUx0veMLoSeR35webK3JeA56CeX7ZJeHYP8eANageSOGfeVWL-eWcp6eTmnleTdIgfOt6BfTq0zfc_RwfXnJEfAloefP3ZifW5tNfewU_gJ3qygca7HgMfmOgbs2CgexysgEDQugWKOHgSknmgO-zpgVdMegHZM1hQMG_hQWs4hZZKshUYOVhU_RJhCjTshHjJ8hH_2nhQxL1hB6athSjTRhT-IVhGm15iOYHNiQ1DtiXWpXiJtpaiYeKsiaXR4iVpvViV367iOSkjiQ7vviHdO8iRypeiTzNJiXowziG2PGiWAz0iW_yjiQVljiXWZSiUyIriHTMTiWQVniAkiRjWIq_jYoLejATSsjK1rrjVOkujFNVqjXOmIjXYHIjFD0SjRYx8jdDNIjCpFDjaV4BjIg0AjUbDyjdvlSjD9o1jZjMQjJ8RejRP2zjVTrXjFS3HjVzrcjctPAjEHZgjNDEbjeS1XjJHHAkQqtEkddv8kFStmkHgTwkNBUOkYIqmkRwL4kXuo3kZdSdkC4WNkO436kUd8wkWfJPkdMpXkE9YfkIdKqkJZrwkQOr-kGt3ykRCD5kTY2zkaBU9kbItXkI-0dkN1XXkZncBlYZJdlL5xDlOcNHlPdkzlbgHmlHzJplL_YilWomDlXAUalT_IhlMeWHlMsl3lXAWilI1oUlMu5LlW3brlZBLNlG0XUlTnEdlGcRPmGysBmWnxqmXxpamcS1Xmfi9ymUeoxmVvvKmYevfmcpcimJEk_ma6v2mJ_ITmSzrQmUGLgmZUVzmFDCzmA4VemXKLjmejNMmG9NHmNpDjmUj6emGFmOmODFCmIVT_mXPF-mBeHsnEH25nQWaInW8IUnX-uQnZfLFnFqE5nO_SvnKbrlnCi7UnHNvknJAySnLV6ynZ5wjnUgoDnLtRInSGv5nHcxwnNtlGnRPQmndlaVnF-S0nB9oTnFWyOnSbolnURmvnbra_neQx7nChVQnVVpLnXs07nbqkPnMPlhnNtUKnZePInNt3ooBGaRoBhuMoKmGloUWV6oDowkoScIcoNgS-oWS26oCUNKoJYLCoPFV4oUDXLoYmn1oeam4oJHKOoJyT5oecbwoapTdoec0XoE9uQoM6xwoNRGToZHV7oZSMPodkRGoF-TaoLCRooPZqVoVGvYoXgNQoFvJ_oHttXoTGn0oYec7oa3EPoAbuboDCG2oPGNXoWgJPoKU0VpMFYYpTYVZpUfJjpJvS8pbEtxpCL4ppHDuypHqMApPzQUpQelRpB3uipJLWCpLkGmpMrozpU0rApXXFNpDyU2pEjxmpNktzpRYjSpXrkfpCCSupFGURpKVpQpWjIepet3hpPrkJpbgSlpFxyxpMtbNpVByvpYJnGpd-v_pUn1KpU3KtpSxbcpb4lnpGeQ_pLoqGpaYzSpe4MPpA05kqClG1qGuXTqNAk5qPsYfqc5NCqEcMIqX9VMqfDQlqGiwbqH7NeqKfoyqVIwyqYKxsqakRIqEvOUqFAUSqH_5pqcHXzqEmxuqTswVqX3aGqc7CPqegOpqCeuKqV0zZqcVWwqMGHoqXvQeqHak5qHzsSqIpOwqZcMIqZ_5MqeCY7qDzZ7qFA3kqF2THqHiPiqLPkPqLkntqWcFgqbjS0qcmMBqdf0gqJiDeqJ6U8qNI6fqOhliqTlScqbuuUqEN3-qOhWFqPE1mqERK2qKMrPqUxx3qZt5eqa-YTqGIKkqN9FkqU9UrqfgYQqCtwfrMbWirPX8UrWBwWrXjYLrN6tArSoIhrTuh9rE_EfrE_VvrF-S1rL5FOrOERprOKnbrQuDLrYK1HrYTsQraacfrFpIfrHuG7rIfqDrNqogrQv8ZrQ1nXrVQyyrYhz3rYyOirBQ21rGLtdrHXJsrVrkrrWFB-rX62nrd0PwrFBUVrLsH0rSpICrToO_rVRKzragQLrANn3rChzbrNLUnrURHVre5n9rD7OarJNLsrMUwarQcv4ral2OrM4vzrPImUrSBo_rFaRErLPPTrQoHErUHnorUytXrVx4OrWrVfrZ0M1rcWw7rAloPrCCHRrD4ZYrGJPZrKRDGrO3FhrVfMUrYBQhrBhmLsKQOTsKTq2sLqTOsb8XUsCv83sI0MlsFh4esH_IZsMBXbsMQE7sZ1oGsZ3oysbA4esfLsbsF3p9sH0W9sJtj7sLjpusQQmssVIqBsarjCsd_IRseX0LsFUWXscw4GsCqsQsIVO4sN4C2sR5ZxsfDlpsMDkMsPMx3sVmsisCT5AsGWPasJbTpsJqrPsTmpSsVYaasVxnFsY9DTsbU1ZsLyrEsQMLmsZVSrsZXu-sDD2AsGv6vsLtVHsRNl1sYIQcsbaSAsf_ROsFmOysPsRKsTO5NseHv-sENY0sLFCVsLqIasPIxEsSbyzsTIJRsTgnNsecNlsGlyZsKI0xsPOM2sQZD7sQaEosTpJvsWqGjsTBu7tUMn9tUZFjtd_aYtBD0TtDJjztDjQDtEDrztJNN3tMxFetOqsvtZO3ztcIs8tcfzhtHfRptVFzOtCJ3WtDp4vtKbnwtYpHRtZjpAtDko6tJatOtLgIXtNJNXtOICCtPtFItU0ENtZjJQtesGotDjD3tFq4mtIDxttQHxjtakIjtb0rNtd_oOtHMuntIpTltVMtBtbsLgteXBitfjw_tEsSTtFCUQtLgRAtQKEhtUvVktVSUxtc_0jtdsWttJmP6tXM2mtfkX4tIGUItJ-1ptVbt-tXQLttAvbLtFGpktdtuntS9OLtTCYMtWJJvtdq6ItePLMtSbp4uZBTpuHWxDuKmL7uN9WhuWGXiueXyKuelKNuEp6puF5z9uWW-kubU7MuclkYuDy2zuFCr3uKhHcuVepduV8MuuYd8ruZDPKuZKk8uZN2jubr1ducZXAue_O7uAckeuKTVIuRmU9uSWqIuStQRuViX_uWSiOuZepauc-acudC4wuBifUuDRHhuDptiuQaB6uQwXWuWCJ1uXlttufBuYuBsDwuFe48uGIRzuGJ3VuG3ucuLLXruRMI3uTSdcudA63uBjYZuCWRouEcoWuEwMJuFsG2uGibyuL-SGuXepIuYCT1uda7euBZxZuDqxzuFrxluGLyOuGR0FuRfHIuUanfuZ2oCubtS3ufSxIuF60DuM0-cuN8KeuXRqsua96DucftAudj15ue0oRuE0wEuHGtquONGHuP2J-uU-90uWBtDudetiueCKQufhXsuBTqyuDSxguFA0WuFFJUuF5zLuIAYKuLoQmuOk0ZuPfP2uPxkquQttHuTHl-ubENxuLklYuTRBIuUjWpuVgMSubhPzuE0YkvGPMgvHYzTvIWVPvLstlvMtUFvQEkvvRjzHvSfKIvT0IQvXIttvJ9xlvRLnTvTQH7vXArRvYMErvYcWavA01_vA3VNvBlZzvHqkUvItr1vLICOvMXFxvM0nOvStH5vU2IbvXQwvvY_2rvZDTOvc_zFvd_4evEQzgvGdxlvIxmlvJR6YvK2DzvLvxCvQm1BvUZqpvXY_YvYhFEvZs2xvdAKIvAtE0vA9lyvC9RkvEr4hvFcT7vGgvBvG9tsvH8puvJQM-vK3PevSzorvaJvxvADO7vIXpwvJwLkvOrIfvYMzsvaqpuvRjvBva39zvfPsVvfZpRvChnxvFG7pvHcRrvH4TmvIiQ0vKuQavNgxxvUEQXvWiRzvXIsPvaOzMvaPzGvccmgvBR0KvKZrZvK3slvZREDvdSmOvJHGevJlVXvTLo-vXW0ovX-VXvcZ2Mve2dZvfEOXvfFqOvILSnvI2MwvJooEvJprUvK-o1vOuTlvTyLCvVCRTvYCwOvd3ZRvfPUKvFBt2vFrOovGnZjvZpW9vaurEvbM1uvboyrvbuvGvAVMowBFRWwFtFdwGPIjwIcafwKGMCwK7I9wLFJfwTZHCwZ-UYwCQw-wDwqPwG8N5wIRShwLiQlwMAIqwOIFxwOWhswPCvWwWDMLwZr9CwaGRTwDUb-wFNPewG9wgwMM5KwO7L8wQLm_wV8HjwegKKwDrMswEdVKwGowTwIoKNwIvRTwKoHPwMHjGwMjUpwMx5PwPzn-wTcVSwT8POwcUxxwdeI-wA_4lwFWk9wF7SxwJEQbwNgv7wUhFdwV3scwewQrwe0LxwCt8mwGFKtwI-yWwJnHswKgJGwNgWQwTky6waJY7wcKLjwc_VGwfmwUwfntawAAEWwHiwuwHxmBwLtF6wNzGCwPvTlwSYzGwbBU8wcNt-wcpMIwdhqIwdpXDwePX3wAaWiwBmVWwHw29wMppnwM4FGwU7Tfwau8Dwbpmxwc0siwd8Edwf4aNwDvVMwR1lKwR3kiwTGNnwUG0ywYQH1wZ0NKwbraOwcq0MweA3qwAtEzwBHXTwIAPdwKKpywS-ZMwXQvGwXurDwbuWewe84xwHE17wIyL6wMtvywMw2dwMxcawT0TZwURsewUhJcwamrLwe0xrwfUSRwAFs6wEq6dwGxJswJV9rwJ_yIwNKZmwUzIAwVyrtwYLq8wc78qwdzYRwd4YywD0WOwFTlFwH206wMJ21wPA0GwTQH9wXdnvwb1U0wcJ4dwE1I1xV5yfxV5r1xXm80xZOUBxZhIzxah0RxHdPIxNJnuxOTlPxRnFWxSe7gxVnLCxXgujxfIUNxA7HzxE9JXxFH8rxHRQjxLkbbxMpvgxNxGOxO8lSxVG0oxVMLfxY_XCxaJrlxfwLAxFv47xNctrxOmJZxTrTAxUkJHxVLXixZy7rxAHu_xAY23xChwkxEQXCxJ74vxKqsuxUwuNxbbWQxBQ6hxFVLuxGvT1xHYOsxMLrZxOyRTxO0E6xPcGWxRCF9xRNlfxV9OgxYAvWxYvoexZQQvxD_TyxKTq8xKhHLxLpOtxMWpWxQ4o5xSP5txT87txVIrbxValuxYsk7xZJajxf9UdxFMroxGjxzxIFzlxSXm3xU4WgxU6oExWcOFxXEWoxYKxjxZ7QDxbdSmxeK5Kxew45xDo07xGFyoxGxSvxH3kyxJvpexKBKfxKHq9xN8lwxQBRLxVaHQxBlzvxCcOGxI6xwxJPMbxJtLCxLoT0xMIDdxOiXrxQ4OlxQ8nUxU4p4xYHKvxYZrMxYhuaxasU7xBpUXxEqYzxFq3MxGNS1xIJNWxK8TIxMP7SxYAS-xYptaxY_XDxaD8YxcCKRxCF6hxCjj-xCxKyxD-XDxL7GoxM2w0xNVxbxOM1rxSDO4xSG4txVyiBxaN1Wxc1umxeTspxF7SnyHGXIyKMLfyKaHoyKsvwyOMleyRBFKyc8ZGydaF6yfcobyHHsOyPfOQyPkJ0yWiIeyY8OZyakrUycOxzyei-_yfaMSyD_xlyEqE0yGgSiyGylyyHVPzyHZVuyMerYyMhK4yPqsvyRenYySnkryaixgycZqSye5MAyB6cGyHJv7yHz2oyIOmOyK6tsyMnMByN6WAyOAjNyOE3LyQGExyQdzKyRu3NyVZ4LyXCv6yc8spyDPY7yJNyVyK7IXyOtvjyVen-yViWeyb1uZyAtZsyBxU2yDYtSyDjoYyEc7qyErvGyK3lGyLlnlyMD8ByRvsvyS5GgyVJTuyX_rxyZaIhyaC2HycAYcydaPnyfgn6yJqHbyPvkIyShKUyTB5IyU7sgyU8p1ybdlPyfFcGyAsnUyDyiqyDzsRyH1QVyIbcUyKnqnyM6rzyORkiyPGWyyQiZKyRUTFyR8tKySfWHyTLFnyXKD9yXkHOyZszzyc2bCye1UhyA_OHyEIaEyHiOtyJDxbyMcN3yPWPdyRNuTyXfcNyYEuiyYu6IyavpQybEWwybINuybTs1yeZexyACiTyBLvyyC22uyFB7QyGBS4yGqtxyHcu7yK25JyK-JnyM_LEyNxzdyQgUlyRuw-yTIH-yTLrEyXXrvyXyI4yZAkeydz1Cyd9Q1yAVTlyCn0MyGgWhyLKnYyMeE6yRrD7yVJWVyWAriyXwqXyYAwxybA0jydj82ydropyA8Y-yBL63yEWubyF0YQyF3zGyGsuuyI4XjyMPb7yMXZmyMdOTyOUEoyQx0ByRf06yS39xyTE2TyTo0tyUDUcyVvq6yXD14ya94Uyb234ycdovyd5wPyeQ1NyG4yxyG-EDyHDpzyH9UnyKrEtyMyXCyPNuEyTTPmyYkMWybhzxybw4MyCmnlzG-W1zI4NfzJMMazKFtazN1ImzOBZ8zQlm2zSK2czS50dzVY0DzV0wLzWb4KzWsPPzYlbpzZN8qzcGsezd0SKzeBOGzfEYtzfmM1zBOaezB84EzDjN4zDrj_zJiI9zJtL2zLJKIzLnGjzRanMzUF4dzUSIFzV-XczWxp7zZB0vzZRO9zZTpazCAxFzC933zDDWFzEbwmzFpRpzHly8zKNpMzLdFszOrwpzPrRdzTHS5zWDyCzWP7ezWWaFzapLWzeTIpzeWGfze0ajzERdOzEa2FzKAL6zNiGyzRmpSzUZEszX7oHzYdwmzZTGlzAnqIzEaL_zJCajzLjKvzOHddzRuEIzTMRgzTmRczV1VfzWGILzWM4szXY5zzXosJzY_JqzZNL9zZrrgzbgFEzddw5zB1YFzDdw_zEVTvzFqOLzJoH-zLmNKzL5rFzNNLZzOKrIzOYEjzaXsfzcx22zDPt0zHST5zHw0XzH2J_zJwLozP_iGzQ7x0zRV1ezWlbkzX9IlzY-OhzZusozaHndzft6bzf-PXzf-56zAQNQzGc2qzHOQUzHxSPzKNWJzKXTSzOCGdzOKtnzPtIzzP0kazRMTxzTEhmzWyyQzXY5zzaU2ozbxp_zeNW8zfV6ZzBF5DzB6NZzHnQQzJSYAzRIJ9zRplfzVaJJzVdMezV-DizaeUBzbxHyzDnXJzGCv_zGssbzG1zUzIcvezJkPPzJmW_zOMNAzQ7lZzSHWmzUBufzUVKZzWQs2zWy5rzak5UzbVPfzbfPjzeEk_zekRkzCmL_zICuHzIHNEzIj4wzJbHMzKB-pzMWJJzOyLJzQl02zSGQpzScTxzTqpvzUiuKzYJoSzYdT5zYtH1zZL5Azbq0fzFlIizFuTqzFy2JzGp2uzKIGqzKS6bzKqvWzL7lezM8LwzPYqzzPlE9zQXUQzRJ05zRW6BzS6NGzTzPlzUK0azVmuNzaKOwza1Gmza4Wiza_2izbuWGzfCuozfpVNzC81Y0D-2Q0JQHV0J1Mn0Kv080Lxn80NOMn0N37p0OBi_0RiL50RpXI0V9cO0ZV1t0a_Ss0bV4s0dkKN0A-YW0ByaW0FR7N0HlPz0IRS30PSwg0Qx8c0VTNd0VomS0Vudd0alW10atFc0ef3s0fRQO0fswn0CPXN0CRXk0DbK-0Ee3s0F-S60HGT70H4550Scsx0VSZu0VaLZ0YIz80YQry0YRVl0fObE0BrH60ClcN0E82C0FXFJ0Fy030H5pZ0Kh0w0N2EH0QdQl0R-Sc0TSqw0U5rx0VtnG0WvSg0fbVk0fjNe0fsYP0CSPW0C4Um0D-kn0G0ZK0HdPC0HdPC0KPNS0Ljty0OrxF0Pxjh0Qm0x0UtXR0VX1T0Yiac0ZQQv0ZyvC0alad0AGuI0CuZr0EoYt0E8KU0FR620GMt20HLQo0JIXb0JIp50JZvP0J6Rp0K9tM0MIw50MPoB0MtyA0PLXu0QX130SQmT0S8Qb0Ufne0UhVY0VUol0YUbc0Z31Q0axKT0dhp80el410fFuS0Fb6g0HNzF0IKpY0IWtj0JQNg0Jv4y0M1RN0PLpk0Pok50Us9v0VhTB0X-qn0YK3u0ZOr-0ZX4V0ZpaQ0aGzg0aX1_0f8kk0dEKg0Z5rp0GRJZ0fHw90GBIA1PYFc1NKuj1PMMq1IOit1OAv41O3E_1bvoL1EFFY1btS31P6s81HYCb1N_vg2DkmT2BpRW2DgGq2GujU2DnG-3OVhs4GkCr4ZGoS5RP2z5D_3S7';
  const LINES = 'A9A3DhA2 MqIyLtDhLsLIFQ LIJjGe A3G6OvKkE8 JjYa OcK6P1 GmRZKPG- GSSTCeCkHAFXIeF3M2Ff CeLG CkJq FXUH HzM2Uo B1ALFuDbHGD4CrALD4EN DqFGGJDEItCOCN FHAxBoHI ApAFDOBvAbBqApFxAFC1Fi OSBtACE4C3EaESBRACGR C3JsOyIdJs ZfNOZdPE NFIVKpPoMeJ4 KpSyPF KqHoQ5IW HoEp Z0KX AvAACzAlEYAWCy BYAl AAMPJEI2MP AHCZ LVC5TOJWJRGLCRFlK9I6LV DKABAcDlB4DoD9BCAnERAgAsBC B4QIZlPtHiGQDo D0BsA_BHBK HSBjHWBABLBfEUEDA1BPDG EDB7 AUBLAK HWH4Zg J7EFBZKRJuD_IxEfDVDZBZ DZEf IgJHZxKWV3JH IwDPN8 GzDCBpG8 DCHt LiKLMB U4KQJKJCPcShZzQO JdFYBDGdPuJeYn IRC0BkCjBrC0 RoUPE0I4NlZiIpR4Zp E0Ip ASCB AMAY DUBbBGCTGBGZ ATBGHQC4 IZFSGKZoNJFS KoDnF9LvQtF9RzDn F1BICCVfF1C8KCDMB3IMDmFaG1Gh KCEw C8Gw HcN1Rt B-IIHgIbClNDEiFvHMKVNpI1FmKnJ-GbH0EtJpPXKmCXJDKUEzFhAI GWNWRR DpCUC6MwAXAQIoEeIJArD2 EeE6 JLEcA6JSAeA6 H7TwN2Cw F5B_CFEWJ1HZKOP4 CFHa EWDJ G_JiDJHaDFEJFnGu CAB_ GxZwZuZsZnYd D6MALPNZJbD6C-HOHRAwJGFJGkC_EqLDCpDdM- CGDgJMIzRQCS DBOgFbMuMpDB NBGCL6PMOtOYL6PNNB OtOXJg AVEVAyBgA-DyAV AyEMHJCn OFSEGUJ0OFO6 RHFqEuBiDkDRCEE-F- MNDkLB DeB8BmHYFFFZ B8HY H5Q-E5DWBuBOEEK0D5CDEIKA DWCD NPL-P-KgHuGgDH L3PwAEL3KFDfElL3 ZjZqZyZv WRZmUGR8ROWR HmMQJhF_IA JhN6MhNtQ2 FRIqBxC2FKGtBx SRNnINQzSR LXJXF2LX DvF8B9A7DSGiB2DXBeBW DSBeLFKBN9PZ B9BWDiK7 M4MgQfNYJOAJAaQe NrFpFcDQL8QeInQsUJ AGD1BJAaD8AJAfA4 AfAdBJ AtEKExKEMELqFLIOH6EKJ8 K-ChBXA2CJBcJ2EGEnBS BcBXEhH8GMJf GoCMH9CcGECxLbAiCfGDHfIfGTA8P9DsRSZ1A8 KcJNHsCx IfI_IH BUDrEBHeHlDrHHBU DaOOGy RDOaSVRDQ0FMKlGfP8NVU5ZtKuNMIaJYK3ZeFoX6OKX7JY FoN- JvARJ3NoLHOWMGZbOWJv DKBzQwGXDzJzCKBBAg DzMrHnQw BBH3FdIQ DxNNPPGnDx MnFeEg MoFe C9AjB0CIGv HwHxBlDNCI JQMYRsPxZcVjA0DNB0CoAjBlDwA0GACYV9HbOq GAEmViA0 CbBMBh BMCdAPCHBNCvFPDuAoCqBTAZ LJPyM3Mc G5KDRrRLG5 FVOeI9G3FVGYBnFsB2 BWEsDvTJDYQP N7ZhZrZk CmANEAFTGFEoAb FTECFzHU FzFILA OpEbJB EHCsIUEH AqCLCVAq CWIDMHKJOMOiCW DtAkBQBVDtAhBFAm BVFkEZGV FkCtC7 CtEO AkFUD3GPBQ BQPHDLDD E3DL LEX2CuA5LEJ6MDAu AsBaEkBwG0FEBEAg IcE_HPB5MZAOIuHE CQD-B5 MZD7KNF0 IEGHL_H2GNL_IE S-NUPdRCOT';
  const REGIONS = {"Europe":45,"Asia":30,"America":45,"Africa":5,"Antarctica":-70,"Pacific":-15,"Australia":-35,"Atlantic":30,"Indian":-15,"Arctic":70,"Brazil":-10,"Canada":45,"Chile":-35,"Mexico":25,"US":35};
  const PLACES = '0 Belem Santarem Boa_Vista Guayaquil Galapagos Pontianak Jayapura Tarawa Kanton Kiritimati Kuching Nauru Singapore Enderbury|5 Brunei Bogota Chuuk Pohnpei Kosrae Cayenne Guyana Colombo Majuro Maldives Kuala_Lumpur Palau Paramaribo Truk Yap Ponape|10 Aruba Kralendijk Costa_Rica Curacao Grenada Phnom_Penh Kwajalein Managua Panama Port_of_Spain Caracas Ho_Chi_Minh Aden Saigon|15 Antigua Barbados St_Barthelemy Belize Cape_Verde Dominica Asmara Guadeloupe Guatemala Guam Tegucigalpa Jamaica St_Kitts Vientiane St_Lucia Yangon Saipan Martinique Montserrat Manila Khartoum Dakar El_Salvador Bangkok St_Vincent Rangoon Asmera|20 Anguilla Santo_Domingo Port-au-Prince Cayman Marigot Nouakchott Mexico_City Cancun Merida Bahia_Banderas Puerto_Rico Lower_Princes Grand_Turk Wake Honolulu Tortola St_Thomas Hawaii Johnston Virgin|25 Nassau Havana El_Aaiun Monterrey Matamoros Mazatlan|30 Cairo Tripoli Chihuahua Ciudad_Juarez Ojinaga Hermosillo Tijuana Midway Ensenada Santa_Isabel|35 Algiers Ceuta Gibraltar Casablanca Malta Tunis Monticello Phoenix Los_Angeles Nicosia|40 Yerevan Baku Tbilisi Bishkek Pyongyang Samarkand Tashkent Istanbul|45 Urumqi Almaty Qyzylorda Aqtau Atyrau Ulaanbaatar Vladivostok Sakhalin Choibalsan Kashgar Ulan_Bator|50 Aqtobe Oral Hovd Irkutsk Chita Aleutian|55 Dawson_Creek Copenhagen Isle_of_Man Qostanay Vilnius Riga Kaliningrad Moscow Ulyanovsk Yekaterinburg Omsk Novosibirsk Barnaul Tomsk Novokuznetsk Krasnoyarsk Kamchatka Sitka Metlakatla|60 Mariehamn Rankin_Inlet Fort_Nelson Whitehorse Tallinn Helsinki Faroe Oslo Kirov Yakutsk Khandyga Magadan Stockholm Anchorage Juneau Yakutat Yukon Alaska Faeroe Jan_Mayen|65 Iqaluit Dawson Nuuk Reykjavik Ust-Nera Srednekolymsk Anadyr Nome Pangnirtung Godthab|70 Cambridge_Bay Inuvik Scoresbysund|75 Resolute Danmarkshavn Thule|-10 Luanda Darwin Recife Maceio Bahia Porto_Velho Rio_Branco Lubumbashi Lima Dili North Porto_Acre|-35 Buenos_Aires San_Luis Santiago Auckland Montevideo|-30 Cordoba Catamarca La_Rioja San_Juan Mendoza Maseru Norfolk ComodRivadavia Rosario|-25 Salta Jujuy Tucuman Sao_Paulo Gaborone Easter Maputo Pitcairn Asuncion Mbabane Johannesburg East|-50 Rio_Gallegos Stanley Kerguelen|-55 Ushuaia Macquarie Punta_Arenas South_Georgia|-20 Lindeman Campo_Grande Windhoek|-15 La_Paz Cuiaba Blantyre St_Helena Lusaka Harare Samoa|-5 Noronha Fortaleza Araguaina Manaus Eirunepe Kinshasa Brazzaville Jakarta Makassar Bougainville Mahe Dar_es_Salaam Ujung_Pandang|-45 Coyhaique Chatham';
  /* end data */
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', RAD = Math.PI / 180;
  const number = (s, i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 64 + ABC.indexOf(s[i + k]); return v; };
  const stars = [];
  for (let i = 0; i < STARS.length; i += 5) {
    const v = number(STARS, i, 5), place = Math.floor(v / 64);
    stars.push({ ra: Math.floor(place / 2048) / 4096 * 360 * RAD, dec: (place % 2048 / 2047 * 180 - 90) * RAD, mag: v % 64 / 8 - 1.5 });
  }
  const lines = LINES.split(' ').map(l => l.match(/../g).map(c => stars[number(c, 0, 2)]));

  // Roughly how far north or south the visitor is
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const town = zone.split('/').pop(), listed = PLACES.split('|').map(p => p.split(' ')).find(p => p.indexOf(town, 1) > 0);
  const latitude = listed ? Number(listed[0]) : REGIONS[zone.split('/')[0]] ?? 40;
  // Looking up towards the equator. Below the equator that means facing north, so the sky is the other way up.
  const flip = latitude < 0 ? -1 : 1, DEC0 = Math.max(-60, latitude < 0 ? latitude + 6 : latitude - 26) * RAD;

  // The part of the sky that is highest right now: a full turn a day, plus about 30 degrees a month
  const overhead = now => {
    const day = (now - new Date(now.getFullYear(), 0, 1)) / 864e5, hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    return ((day + 286) / 365.25 * 360 + hour * 15 + 180) % 360 * RAD;
  };

  const twinkles = document.createElement('div');
  twinkles.id = 'twinkles'; twinkles.setAttribute('aria-hidden', 'true');
  canvas.after(twinkles);

  let width = 0, height = 0;
  const glows = new Map();
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const RA0 = overhead(new Date());
    const ratio = Math.min(devicePixelRatio || 1, 2), ctx = canvas.getContext('2d');
    if (w !== width || h !== height) { width = w; height = h; canvas.width = w * ratio; canvas.height = h * ratio; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
    // About 68 degrees of sky across the shorter side, so a phone still shows whole constellations
    const scale = Math.min(w, h) / (4 * Math.tan(68 / 4 * RAD));
    for (const s of stars) {
      const d = s.ra - RA0, c = Math.sin(DEC0) * Math.sin(s.dec) + Math.cos(DEC0) * Math.cos(s.dec) * Math.cos(d);
      s.up = c > -.3;
      const k = 2 * scale / (1 + c);
      s.x = w / 2 - flip * k * Math.cos(s.dec) * Math.sin(d);
      s.y = h / 2 - flip * k * (Math.cos(DEC0) * Math.sin(s.dec) - Math.sin(DEC0) * Math.cos(s.dec) * Math.cos(d));
    }
    ctx.strokeStyle = 'rgba(150,175,235,.2)'; ctx.lineWidth = 1; ctx.beginPath();
    for (const l of lines) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i];
      if (!a.up || !b.up) continue;
      const long = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / long, uy = (b.y - a.y) / long, gap = Math.min(5, long / 4);
      ctx.moveTo(a.x + ux * gap, a.y + uy * gap); ctx.lineTo(b.x - ux * gap, b.y - uy * gap);
    }
    ctx.stroke();
    const bright = [];
    for (const s of stars) {
      if (!s.up || s.x < 0 || s.y < 0 || s.x > w || s.y > h) continue;
      const r = Math.max(.75, 2.4 - s.mag * .34);
      ctx.fillStyle = `rgba(226,224,245,${Math.max(.4, Math.min(.95, 1 - s.mag * .12))})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill();
      if (bright.length < 14) bright.push(s); // stars are stored brightest first
    }
    for (const [s, t] of glows) if (!bright.includes(s)) { t.remove(); glows.delete(s); }
    for (const s of bright) {
      let t = glows.get(s);
      if (!t) {
        t = document.createElement('i');
        glows.set(s, t); twinkles.append(t);
      }
      t.style.left = s.x.toFixed(1) + 'px'; t.style.top = s.y.toFixed(1) + 'px';
    }
  }
  draw();
  canvas.classList.add('is-ready'); twinkles.classList.add('is-ready');
  addEventListener('resize', () => { if (canvas.clientWidth !== width || canvas.clientHeight !== height) draw(); }, { passive: true });
  setInterval(() => { if (!document.hidden) draw(); }, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });

  // Twinkling: one bright star changes a little, about once a second
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
    const t = twinkles.children[Math.floor(Math.random() * twinkles.children.length)];
    if (t && !document.hidden) t.style.opacity = (.15 + Math.random() * .75).toFixed(2);
  }, 900);

  // Everything that moves for decoration settles after 6 quiet seconds, and wakes when the page is used
  let timer;
  const wake = () => {
    document.documentElement.classList.remove('is-resting');
    clearTimeout(timer);
    timer = setTimeout(() => document.documentElement.classList.add('is-resting'), 6000);
  };
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(e, wake, { passive: true });
  wake();
})();
