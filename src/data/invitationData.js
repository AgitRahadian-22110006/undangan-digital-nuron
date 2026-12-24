export const invitationData = {
  slug: "nuron-saripah", // unik per customer; dipakai untuk memisahkan ucapan di database
  couple: {
    groom: {
      fullName: "Nuron Fadilah, S.Kom",
      nickName: "Nuron",
      father: "Alm. Bapak Edi Samsudin",
      mother: "Ibu Ai Sumiati",
      childOrder: "Putra pertama dari 2 bersaudara",
      instagram: "@nrn_fadilah",
      instagramUrl: "https://www.instagram.com/nrn_fadilah?avpt=MWFqdzZtZGw5NWhjNw==",
      photo: "/images/w2.jpg",
    },

    bride: {
      fullName: "Saripah Noer Sahara, S.Pd",
      nickName: "Saripah",
      father: "Alm. Bapak Effendy Hasim",
      mother: "Ibu Ade Rosmawati",
      childOrder: "Putri pertama dari 3 bersaudara",
      instagram: "@Syarifaaahns",
      instagramUrl: "https://www.instagram.com/syarifaaahns?evlk=MXRwYWRseGw2NGdqag==",
      photo: "/images/w3.jpg",
    },
  },

  event: {
    dateTarget: "2027-01-02T07:00:00+07:00",

    akad: {
      title: "Akad Nikah",
      dayDate: "Sabtu, 2 Januari 2027",
      time: "07.00 WIB - Selesai",
      venue: "Kediaman Mempelai",
      address: "Kp. Panawuan RT 02/RW 08, Desa Pangauban, Kecamatan Pacet, Kabupaten Bandung, Jawa Barat",
      mapsUrl: "https://maps.app.goo.gl/v1FNRoPshzr4nMnG7",
    },

    reception: {
      title: "Resepsi Pernikahan",
      dayDate: "Sabtu, 2 Januari 2027",
      time: "08.00 WIB - Selesai",
      venue: "Kediaman Mempelai",
      address: "Kp. Panawuan RT 02/RW 08, Desa Pangauban, Kecamatan Pacet, Kabupaten Bandung, Jawa Barat",
      mapsUrl: "https://maps.app.goo.gl/v1FNRoPshzr4nMnG7",
    },
  },

  text: {
    opening:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.",

    quote:
      "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",

    quoteSource: "QS. Ar-Rum : 21",

    closing:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  },

  loveStory: [
    {
      title: "Pertemuan",
      date: "Awal Cerita",
      description:
        "Tidak ada yang kebetulan di dunia ini. Kami dipertemukan pada waktu yang tepat, dengan cara yang sederhana namun berkesan.",
    },
    {
      title: "Pendekatan",
      date: "Perjalanan",
      description:
        "Seiring berjalannya waktu, kami semakin dekat. Banyak cerita, doa, dan harapan yang tumbuh bersama.",
    },
    {
      title: "Lamaran",
      date: "Langkah Serius",
      description:
        "Dengan restu keluarga, kami memantapkan hati untuk melangkah ke hubungan yang lebih serius.",
    },
    {
      title: "Menikah",
      date: "Januari 2027",
      description:
        "Atas izin Allah SWT dan doa restu keluarga, kami memutuskan untuk menyempurnakan ibadah dalam ikatan pernikahan.",
    },
  ],

  media: {
    cover: "/images/w1.jpg",
    hero: "/images/w1.jpg",

    music: "/audio/laguwedding.mp3",
    musicTitle: "Lagu Wedding",

    // tiap kelompok mulai di baris baru; tiap baris di bawah = pasangan kiri & kanan
    gallery: [
      [ // sesi latar biru
        "/images/w4.jpg", "/images/w8.jpg",
        "/images/w6.jpg", "/images/w7.jpg",
        "/images/w5.jpg", "/images/w9.jpg",
        "/images/w10.jpg",
      ],
      [ // sesi studio
        "/images/w16.jpeg", "/images/w18.jpeg",
        "/images/w19.jpeg", "/images/w21.jpeg",
        "/images/w17.jpeg", "/images/w23.jpeg",
        "/images/w22.jpeg", "/images/w20.jpeg",
        "/images/w24.jpeg", "/images/w26.jpeg",
        "/images/w25.jpeg",
      ],
    ],
    // foto mendatar (lainnya dianggap tegak)
    galleryWide: ["/images/w4.jpg", "/images/w5.jpg", "/images/w6.jpg", "/images/w7.jpg", "/images/w8.jpg", "/images/w9.jpg"],

    // foto latar section (opsional). Hapus barisnya bila tidak ingin memakai foto.
    sectionBg: {
      countdown: "/images/w21.jpeg",
      acara: "/images/w18.jpeg",
      rsvp: "/images/w19.jpeg",
    },
  },

  gift: {
    accounts: [
      { bank: "Dana", logo: "/images/Dana-logo.png", accountNumber: "082127170928", accountName: "Nuron Fadilah" },
      { bank: "SeaBank", logo: "/images/seabank.png", logoContain: true, accountNumber: "901868968174", accountName: "Saripah Noer Sahara" },
    ],
    giftAddress: "Kp. Panawuan RT 02/RW 08, Desa Pangauban, Kecamatan Pacet, Kabupaten Bandung, Jawa Barat",
  },

  meta: {
    shareNames: "Nuron & Saripah", // nama singkat untuk pratinjau WhatsApp
    image: "/images/pratinjau.jpg", // gambar pratinjau WhatsApp, 1200x630, di bawah 300 KB
    title: "Nuron Fadilah & Saripah Noer Sahara | Wedding Invitation",
    description:
      "Undangan pernikahan Nuron Fadilah dan Saripah Noer Sahara. Akad nikah Sabtu, 2 Januari 2027 di Kediaman Mempelai, Pacet, Kabupaten Bandung.",
  },
};