/* The night sky behind every page: real stars and constellations, as they stand right now by the visitor's clock,
   seen from the northern half of the world. chat.js loads this after the page has finished. The sky drifts as slowly
   as the real one, so it is only redrawn every 10 seconds.
   Star data: d3-celestial, copyright (c) 2015 Olaf Frohn, BSD license. Licence text: scripts/d3-celestial-LICENSE.txt. Packed by scripts/build-sky.js. */
(() => {
  /* data */
  const STARS = 'JANBATBTaMY025MHC4LNG_uiNKNQ7PH5RUQadxkSGIy7TR5OBUV_LTUKWU-VenqvVbl4CWNhSIXJTq2YKG1qZXapaZHOxIZHQVFZHePyadhHpaHkvpaK4HlaRNZ8aEi43aYip4aOwa-aJhrTbSZYwbXfoXbH_3_bI1y6bDYf3cIgszcMnOdcC1UKcNxzhcA-MzcZOrUcS0JicAMVKdBjWVdHuuSdTzdLdeSHqdXcyOdEL3RdCwXhdPwyldBQ6ydQ7HTeKwI5eUx0veMLoSeR35webK3JeA56CeX7ZJeHYP8eANageVWL-eWcp6eTmnleTdIgfOt6BfTq0zfc_RwfXnJEfAloefP3ZifW5tNfewU_gJ3qygca7Hgbs2CgexysgEDQugWKOHgSknmgO-zpgVdMegHZM1hQWs4hZZKshUYOVhU_RJhCjTshHjJ8hH_2nhQxL1hB6athSjTRhT-IVhGm15iOYHNiXWpXiJtpaiYeKsiaXR4iVpvViV367iQ7vviHdO8iRypeiTzNJiXowziG2PGiWAz0iW_yjiXWZSiUyIriHTMTiWQVniWIq_jYoLejATSsjK1rrjFNVqjXYHIjFD0SjRYx8jdDNIjaV4BjIg0AjD9o1jZjMQjJ8RejRP2zjVTrXjFS3HjVzrcjctPAjEHZgjeS1XjQqtEkddv8kFStmkHgTwkNBUOkYIqmkRwL4kXuo3kZdSdkC4WNkO436kUd8wkWfJPkdMpXkE9YfkIdKqkJZrwkQOr-kGt3ykTY2zkaBU9kbItXkI-0dkN1XXkZncBlYZJdlL5xDlOcNHlbgHmlHzJplL_YilXAUalT_IhlMeWHlXAWilI1oUlMu5LlW3brlZBLNlG0XUlGcRPmGysBmWnxqmXxpamcS1Xmfi9ymUeoxmVvvKmYevfmcpcima6v2mJ_ITmSzrQmUGLgmZUVzmA4VemXKLjmejNMmG9NHmUj6emIVT_mBeHsnEH25nQWaInW8IUnX-uQnZfLFnO_SvnKbrlnCi7UnHNvknJAySnLV6ynZ5wjnUgoDnLtRInSGv5nHcxwnRPQmndlaVnF-S0nB9oTnFWyOnSbolnbra_neQx7nChVQnVVpLnXs07nNtUKnZePInNt3ooBGaRoBhuMoUWV6oDowkoScIcoNgS-oWS26oCUNKoJYLCoPFV4oUDXLoYmn1oJHKOoJyT5oecbwoapTdoec0XoE9uQoM6xwoZHV7oZSMPodkRGoF-TaoLCRooPZqVoVGvYoXgNQoFvJ_oHttXoTGn0oYec7oAbuboPGNXoWgJPoKU0VpMFYYpTYVZpUfJjpJvS8pbEtxpCL4ppHDuypHqMApPzQUpB3uipJLWCpMrozpU0rApDyU2pEjxmpNktzpCCSupFGURpKVpQpWjIepet3hpbgSlpFxyxpMtbNpVByvpd-v_pUn1KpU3KtpSxbcpGeQ_pLoqGpaYzSpe4MPpA05kqGuXTqPsYfqc5NCqEcMIqX9VMqfDQlqGiwbqH7NeqKfoyqVIwyqYKxsqakRIqEvOUqFAUSqH_5pqcHXzqEmxuqTswVqX3aGqegOpqCeuKqV0zZqcVWwqMGHoqXvQeqHzsSqIpOwqZcMIqZ_5MqeCY7qDzZ7qFA3kqF2THqHiPiqLkntqbjS0qcmMBqdf0gqJ6U8qNI6fqTlScqbuuUqEN3-qOhWFqPE1mqERK2qKMrPqUxx3qZt5eqa-YTqGIKkqU9UrqfgYQqCtwfrMbWirPX8UrWBwWrXjYLrN6tArSoIhrE_VvrF-S1rOERprOKnbrYK1HrYTsQraacfrFpIfrIfqDrNqogrQv8ZrQ1nXrVQyyrYhz3rYyOirBQ21rGLtdrHXJsrX62nrd0PwrFBUVrLsH0rSpICrToO_rVRKzragQLrANn3rChzbrNLUnrURHVre5n9rD7OarJNLsrMUwarQcv4ral2OrM4vzrSBo_rFaRErLPPTrUHnorUytXrVx4OrWrVfrZ0M1rcWw7rAloPrCCHRrD4ZYrGJPZrVfMUrYBQhrKQOTsKTq2sLqTOsb8XUsCv83sI0MlsFh4esH_IZsMBXbsZ1oGsZ3oysbA4esfLsbsF3p9sH0W9sLjpusVIqBsd_IRseX0LsFUWXscw4GsCqsQsIVO4sR5ZxsPMx3sVmsisCT5AsGWPasJbTpsJqrPsTmpSsVYaasbU1ZsLyrEsQMLmsZVSrsZXu-sDD2AsGv6vsLtVHsYIQcsbaSAsf_ROsFmOysPsRKsTO5NseHv-sENY0sLqIasPIxEsSbyzsTIJRsTgnNsecNlsGlyZsKI0xsPOM2sTpJvsTBu7tUMn9td_aYtBD0TtDjQDtEDrztJNN3tOqsvtZO3ztcIs8tcfzhtHfRptVFzOtCJ3WtDp4vtKbnwtYpHRtZjpAtDko6tJatOtLgIXtNJNXtZjJQtFq4mtIDxttQHxjtakIjtb0rNtd_oOtHMuntIpTltVMtBtbsLgtfjw_tEsSTtFCUQtLgRAtUvVktVSUxtc_0jtdsWttJmP6tXM2mtfkX4tIGUItJ-1ptVbt-tXQLttAvbLtFGpktdtuntS9OLtTCYMtWJJvtdq6ItePLMtSbp4uZBTpuHWxDuKmL7uN9WhuWGXiueXyKuelKNuEp6puF5z9uWW-kubU7MuDy2zuFCr3uKhHcuVepduV8MuuYd8ruZDPKuZN2jubr1ducZXAue_O7uKTVIuRmU9uSWqIuStQRuViX_uZepauc-acudC4wuBifUuDRHhuDptiuQwXWuWCJ1uXlttufBuYuFe48uGIRzuGJ3VuG3ucuLLXruRMI3uTSdcudA63uBjYZuCWRouEcoWuEwMJuGibyuL-SGuXepIuYCT1uda7euBZxZuDqxzuFrxluGLyOuGR0FuRfHIuUanfuZ2oCubtS3ufSxIuF60DuM0-cuN8KeuXRqsua96DucftAudj15ue0oRuE0wEuHGtquP2J-uU-90uWBtDudetiueCKQufhXsuBTqyuDSxguFA0WuFFJUuF5zLuIAYKuLoQmuOk0ZuPfP2uQttHubENxuUjWpuVgMSubhPzuE0YkvGPMgvHYzTvIWVPvLstlvMtUFvRjzHvSfKIvT0IQvXIttvJ9xlvRLnTvTQH7vXArRvYcWavA01_vA3VNvBlZzvItr1vM0nOvStH5vU2IbvXQwvvY_2rvZDTOvc_zFvd_4evEQzgvGdxlvJR6YvLvxCvQm1BvUZqpvXY_YvZs2xvdAKIvC9RkvEr4hvFcT7vGgvBvG9tsvH8puvJQM-vK3PevSzorvaJvxvADO7vIXpwvJwLkvOrIfvYMzsvaqpuvRjvBva39zvfPsVvfZpRvChnxvFG7pvHcRrvH4TmvIiQ0vKuQavNgxxvUEQXvWiRzvXIsPvaOzMvaPzGvBR0KvKZrZvK3slvJlVXvTLo-vXW0ovX-VXvcZ2Mve2dZvfEOXvfFqOvILSnvI2MwvJooEvJprUvK-o1vOuTlvTyLCvVCRTvYCwOvd3ZRvfPUKvFBt2vFrOovGnZjvZpW9vaurEvbM1uvboyrvbuvGvAVMowBFRWwGPIjwIcafwKGMCwK7I9wLFJfwZ-UYwCQw-wDwqPwG8N5wIRShwLiQlwMAIqwPCvWwWDMLwZr9CwaGRTwDUb-wFNPewG9wgwMM5KwO7L8wV8HjwegKKwDrMswEdVKwGowTwIoKNwIvRTwKoHPwMjUpwMx5PwPzn-wTcVSwT8POwcUxxwdeI-wA_4lwF7SxwJEQbwNgv7wV3scwewQrwe0LxwCt8mwGFKtwI-yWwJnHswKgJGwNgWQwTky6waJY7wcKLjwc_VGwfmwUwfntawHiwuwPvTlwSYzGwbBU8wcNt-wcpMIwdhqIwdpXDwePX3wAaWiwBmVWwHw29wMppnwU7Tfwau8Dwc0siwf4aNwDvVMwTGNnwUG0ywYQH1wZ0NKwbraOwcq0MweA3qwBHXTwIAPdwKKpywS-ZMwXQvGwXurDwbuWewe84xwHE17wIyL6wMtvywMw2dwMxcawT0TZwURsewUhJcwamrLwe0xrwfUSRwAFs6wEq6dwGxJswJV9rwJ_yIwNKZmwUzIAwVyrtwYLq8wc78qwdzYRwd4YywD0WOwH206wMJ21wPA0GwTQH9wXdnvwb1U0wcJ4dwE1I1xV5yfxV5r1xXm80xZOUBxZhIzxah0RxHdPIxNJnuxSe7gxVnLCxXgujxfIUNxA7HzxE9JXxFH8rxHRQjxLkbbxMpvgxVG0oxVMLfxY_XCxaJrlxfwLAxFv47xNctrxOmJZxTrTAxUkJHxVLXixZy7rxAHu_xAY23xChwkxEQXCxJ74vxKqsuxUwuNxbbWQxBQ6hxFVLuxGvT1xHYOsxMLrZxOyRTxV9OgxYAvWxYvoexZQQvxD_TyxKTq8xKhHLxLpOtxMWpWxQ4o5xSP5txT87txVIrbxZJajxf9UdxFMroxGjxzxIFzlxU4WgxU6oExWcOFxXEWoxYKxjxZ7QDxbdSmxeK5Kxew45xDo07xGFyoxGxSvxJvpexKBKfxKHq9xQBRLxVaHQxBlzvxCcOGxI6xwxJPMbxJtLCxLoT0xOiXrxQ4OlxQ8nUxU4p4xYHKvxYZrMxYhuaxasU7xBpUXxEqYzxFq3MxGNS1xIJNWxK8TIxMP7SxYAS-xYptaxY_XDxaD8YxcCKRxCF6hxCxKyxD-XDxM2w0xNVxbxOM1rxSDO4xSG4txaN1Wxc1umxeTspxF7SnyHGXIyKMLfyKaHoyKsvwyc8ZGyfcobyHHsOyPfOQyPkJ0yWiIeyY8OZyakrUycOxzyei-_yfaMSyD_xlyGgSiyHVPzyHZVuyMerYyMhK4yPqsvyRenYyaixgycZqSye5MAyB6cGyHJv7yHz2oyK6tsyMnMByN6WAyOE3LyQdzKyRu3NyVZ4LyXCv6yc8spyDPY7yJNyVyK7IXyOtvjyVen-yViWeyb1uZyAtZsyBxU2yDYtSyDjoYyEc7qyErvGyLlnlyMD8ByRvsvyVJTuyX_rxyZaIhyaC2HycAYcydaPnyfgn6yJqHbyShKUyTB5IyU7sgyU8p1yfFcGyAsnUyDzsRyH1QVyIbcUyKnqnyM6rzyPGWyyQiZKyRUTFyR8tKySfWHyXkHOyZszzyc2bCye1UhyA_OHyEIaEyHiOtyJDxbyMcN3yPWPdyRNuTyXfcNyYEuiyYu6IyavpQybEWwybINuybTs1yeZexyBLvyyC22uyFB7QyGBS4yGqtxyHcu7yK25JyK-JnyM_LEyNxzdyQgUlyRuw-yTIH-yTLrEyXXrvyXyI4ydz1Cyd9Q1yAVTlyCn0MyGgWhyLKnYyVJWVyWAriyXwqXyYAwxybA0jydj82ydropyA8Y-yBL63yEWubyF0YQyF3zGyGsuuyI4XjyMPb7yMXZmyMdOTyQx0ByRf06yS39xyTE2TyTo0tyUDUcyVvq6yXD14ya94Uyb234ycdovyd5wPyeQ1NyG4yxyHDpzyH9UnyMyXCyPNuEyTTPmyYkMWybhzxybw4MyCmnlzG-W1zI4NfzJMMazKFtazN1ImzOBZ8zSK2czS50dzVY0DzV0wLzWb4KzWsPPzYlbpzZN8qzcGsezd0SKzeBOGzfEYtzfmM1zBOaezB84EzDjN4zJiI9zJtL2zLJKIzRanMzUF4dzUSIFzV-XczWxp7zZB0vzZRO9zZTpazCAxFzC933zDDWFzEbwmzFpRpzHly8zKNpMzOrwpzPrRdzTHS5zWDyCzWP7ezWWaFzapLWzeTIpze0ajzERdOzEa2FzKAL6zRmpSzX7oHzYdwmzAnqIzEaL_zJCajzLjKvzOHddzTMRgzTmRczV1VfzWGILzWM4szXY5zzXosJzY_JqzZNL9zZrrgzddw5zB1YFzDdw_zEVTvzFqOLzJoH-zLmNKzL5rFzNNLZzOKrIzaXsfzcx22zDPt0zHST5zHw0XzH2J_zJwLozQ7x0zRV1ezWlbkzX9IlzY-OhzZusozaHndzft6bzf-PXzf-56zAQNQzGc2qzHOQUzHxSPzKNWJzKXTSzOKtnzPtIzzRMTxzWyyQzXY5zzaU2ozbxp_zeNW8zfV6ZzBF5DzB6NZzHnQQzJSYAzRIJ9zVaJJzVdMezaeUBzbxHyzDnXJzGCv_zGssbzG1zUzIcvezJkPPzJmW_zOMNAzSHWmzUBufzUVKZzWQs2zWy5rzak5UzbVPfzbfPjzekRkzCmL_zICuHzIHNEzIj4wzJbHMzKB-pzMWJJzOyLJzQl02zSGQpzScTxzTqpvzUiuKzYJoSzYdT5zYtH1zZL5Azbq0fzFlIizFuTqzFy2JzGp2uzKS6bzKqvWzM8LwzPYqzzQXUQzRJ05zRW6BzS6NGzTzPlzUK0azVmuNzaKOwza4Wiza_2izbuWGzfCuozfpVNzC81Y0D-2Q0JQHV0J1Mn0Kv080Lxn80NOMn0N37p0RiL50RpXI0V9cO0ZV1t0a_Ss0bV4s0dkKN0A-YW0ByaW0FR7N0HlPz0IRS30PSwg0Qx8c0VTNd0Vudd0alW10ef3s0fRQO0fswn0CPXN0CRXk0DbK-0Ee3s0F-S60HGT70H4550Scsx0VSZu0VaLZ0YIz80YQry0YRVl0fObE0BrH60ClcN0E82C0Fy030H5pZ0Kh0w0QdQl0R-Sc0TSqw0U5rx0WvSg0fbVk0fjNe0fsYP0CSPW0C4Um0G0ZK0HdPC0HdPC0KPNS0Ljty0OrxF0Qm0x0UtXR0VX1T0Yiac0ZQQv0ZyvC0alad0AGuI0CuZr0EoYt0E8KU0FR620GMt20HLQo0JIXb0JIp50JZvP0J6Rp0K9tM0MIw50MPoB0MtyA0PLXu0QX130S8Qb0Ufne0UhVY0VUol0YUbc0Z31Q0axKT0dhp80el410fFuS0Fb6g0HNzF0IKpY0IWtj0JQNg0Jv4y0M1RN0PLpk0Us9v0VhTB0X-qn0YK3u0ZOr-0ZX4V0ZpaQ0aGzg0aX1_0dEKg0Z5rp0GRJZ0fHw90GBIA1NKuj1PMMq1OAv41bvoL1btS31P6s81N_vg2BpRW2ZGoS5RP2z5D_3S7';
  const LINES = 'AwAqC-Ap KtHVJ5C-J4JaEa JaH9Fc AqFzMdI4EL H9VB MQJNNe FRPmCECIF3EfHGE7K2Em CEJY CIIE EfRN GkK2Rr BjAHEzC5F9DQCPAHDQDh ETAkBXF_ AfADCuBeATBZAfE2ADCZEo MGBcABEHCaDtDlBCABFQ CaIGMgHFIG WBLNV_My LFG-I8NTKiIS I8QAMz I9GaOZG_ GaD6 WLIs AiAACXAcDrAPCW BJAc AAKTHlHYKT AFB_ JlCcQZHyHtFMB6EqJQHbJl DMBbAyA5A8 DaBo IVDbBKInIIDWHUDxC0C4BK C4Dx FsCkBYF1 CkGf JvIiKI R5ImHoHjNJPyWKNz H3EgA1FbNXH4VM G6CYBTCHBaCY PBRTEDHZLhWDHQPPWH EDHQ CzBLA4B7FEFY ANA4GHCb HBEbFLWGLJEb E6A6BuSaE6CfIbCsBlG3DCEiFuFf IbEB CfFq GRLvPG FVLUOv DDB8CdKwAQALHPDwG0AgDO DwEJ GpQ3LwCU E9BsBxDpIPGOIlNh BxGP DpCp F2H8CpGPCmDfEsFo BtBs DSKHJhLXH2DSChGFGIAjHnEVFiCiD7JVCNC7K- LBFFKDM6McMMKDM7LB McMLH6 AODoAlBQAxDKAO AlDgGACL L9PZFTIOL9Mo OmEvD_BSDBCwBwENFB KRDBJU C8BpBVGNESEh BpGN C1Bv LOKGNnI0GgFeCo KANZACKAIdC9D2KA TGWFRMPSOtTG GYKUH7FCGu H7LzKlLoOW DIFABqAuCxFgBkC2BOBH CxBOJXIaL1NG BqBHC_JO K4KkOCLWHqAGASOB LmEuEjCvKFOBHOOORP AEDNA7ASDUAGAWAr AWAUA7 JRCGBIApB0BMIQDcD4BD BMBIDzGqFNH5 FkB2GrCCFHCVJpAZCFFGGUHHFSAvNmDFOwWMAv IwHpGeCV HHHgGy OiMOPoOiOUEWI5FdNlLTR6WJJBLMHCHzJKWAEtUkMCUlHz EtL2 IJAMIRLjJZMKKMV9MKIJ CqBhORFWDLINB1A0AX DLKuGZOR A0GnEkG5 KrElDy KsEl CgAaBiBzFp GhGiBUCtBz HsKcPFNaV-SeAnCtBiCMAaBUDJAnFDB-S1GQMZ FDD3SdAn CBA9BR A9CDAKByA-CTEZDHAeCOBEAR JbNbK3Kg FyIcPEOqFy EeMRHeFwEeFXBWExBk BHD9DIQUC3N0 L0WCWIWE CKAIDXEcFID5AT EcDZE4GK E4EUJT MYDuHi DdCQG9Dd DGAbBBBGDGAYA3Ad BGEpDsFU EpCRCe CRDi AbEdDPFPBB BBM1CrCl EGCr JWUhCSAsJWIUKKAh HEEOGGBmKdAJHSF7 B5DVBm KdDTIkE5 QJLSNKOhMH';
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

  // The part of the sky that is highest right now: a full turn a day, plus about 30 degrees a month
  const DEC0 = 14 * RAD;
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
      s.x = w / 2 - k * Math.cos(s.dec) * Math.sin(d);
      s.y = h / 2 - k * (Math.cos(DEC0) * Math.sin(s.dec) - Math.sin(DEC0) * Math.cos(s.dec) * Math.cos(d));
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
        const i = stars.indexOf(s);
        t = document.createElement('i'); t.style.animationDuration = `${4 + i % 5}s`; t.style.animationDelay = `-${i * 1.7 % 9}s`;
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
})();
