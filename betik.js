
const kartListesi = document.getElementById("kart-listesi");
const aramaKutusu = document.getElementById("arama");
const sonucSayisi = document.getElementById("sonuc-sayisi");
const haftaButonlari = document.querySelectorAll(".hafta-filtre");
const siralamaSecimi = document.getElementById("sirala");

let kavramlar = [];
let seciliHafta = "tumu";

async function kavramlariYukle() {
    try {
        const cevap = await fetch("kavramlar.json");

        if (!cevap.ok) {
            throw new Error("Kavram dosyası yüklenemedi.");
        }

        kavramlar = await cevap.json();
        kavramlariGoster();

    } catch (hata) {
        sonucSayisi.textContent =
            "Kavramlar yüklenirken bir hata oluştu.";
        console.error("Veri yükleme hatası:", hata);
    }
}

function kartlariCiz(liste) {
    kartListesi.innerHTML = "";

    liste.forEach(function (kavram) {
        const kart = document.createElement("article");
        kart.className = "kart";

        const baslik = document.createElement("h2");
        baslik.textContent = kavram.terim;

        const ingilizce = document.createElement("span");
        ingilizce.className = "ingilizce";
        ingilizce.textContent = kavram.ingilizce;

        baslik.appendChild(ingilizce);

        const hafta = document.createElement("span");
        hafta.className = "etiket";
        hafta.textContent = "Hafta " + kavram.hafta;

        const tanim = document.createElement("p");
        tanim.textContent = kavram.tanim;

        const ornek = document.createElement("p");
        ornek.className = "ornek";
        ornek.textContent = "Örnek: " + kavram.ornek;

        kart.appendChild(baslik);
        kart.appendChild(hafta);
        kart.appendChild(tanim);
        kart.appendChild(ornek);

        kartListesi.appendChild(kart);
    });
}

function kavramlariGoster() {
    const arananKelime = aramaKutusu.value
               .toLocaleLowerCase("tr").replaceAll("ı", "i")
        .trim();

    let filtrelenmisListe = kavramlar.filter(function (kavram) {
               const terim = kavram.terim.toLocaleLowerCase("tr").replaceAll("ı", "i");
        const tanim = kavram.tanim.toLocaleLowerCase("tr").replaceAll("ı", "i");
        const aramaUygun =
            terim.includes(arananKelime) ||
            tanim.includes(arananKelime);

        const haftaUygun =
            seciliHafta === "tumu" ||
            kavram.hafta.toString() === seciliHafta;

        return aramaUygun && haftaUygun;
    });

    if (siralamaSecimi.value === "alfabetik") {
        filtrelenmisListe.sort(function (a, b) {
            return a.terim.localeCompare(b.terim, "tr");
        });
    } else {
        filtrelenmisListe.sort(function (a, b) {
            return a.id - b.id;
        });
    }

    sonucSayisi.textContent =
        filtrelenmisListe.length + " kavram gösteriliyor.";

    if (filtrelenmisListe.length === 0) {
        kartListesi.innerHTML =
            "<p>Aramanıza uygun kavram yok.</p>";
        return;
    }

    kartlariCiz(filtrelenmisListe);
}

aramaKutusu.addEventListener("input", kavramlariGoster);

haftaButonlari.forEach(function (buton) {
    buton.addEventListener("click", function () {
        seciliHafta = buton.dataset.hafta;

        haftaButonlari.forEach(function (digerButon) {
            digerButon.classList.remove("aktif");
        });

        buton.classList.add("aktif");

        kavramlariGoster();
    });
});

siralamaSecimi.addEventListener("change", kavramlariGoster);

kavramlariYukle();
