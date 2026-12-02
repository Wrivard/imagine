// Verified against the company's Houzz profile credentials.
// Official, unmodified @2x PNG badges sourced from that profile's stylesheet:
// https://sk.hzcdn.com/assets/en-US/20261130195217/css/proProfileForBot_f8aa7fbc1532c5383c58.bundle.css
// Service badge IDs for 2025…2017: 67, 64, 60, 57, 54, 49, 47, 44, 41.
export const houzzAwards = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map(year => ({
  year,
  image: `${import.meta.env.BASE_URL}images/awards/houzz-service-${year}.png`,
  title: `Best of Houzz ${year} — Service`,
}));
