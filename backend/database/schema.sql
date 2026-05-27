-- 1. TABEL USERS
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' NOT NULL,
    CONSTRAINT chk_role CHECK (role IN ('user', 'admin'))
);

-- 2. TABEL BIODATA (Data Pribadi Pelamar)
CREATE TABLE biodata (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    posisi_dilamar VARCHAR(100) NOT NULL,
    nama VARCHAR(150) NOT NULL,
    no_ktp VARCHAR(16) NOT NULL UNIQUE,
    tempat_lahir VARCHAR(100) NOT NULL,
    tanggal_lahir DATE NOT NULL,
    jenis_kelamin VARCHAR(20) NOT NULL,
    agama VARCHAR(30) NOT NULL,
    golongan_darah VARCHAR(5),
    status VARCHAR(30) NOT NULL,
    alamat_ktp TEXT NOT NULL,
    alamat_tinggal TEXT NOT NULL,
    email VARCHAR(100) NOT NULL,
    no_telp VARCHAR(20) NOT NULL,
    orang_terdekat_dihubungi VARCHAR(150),
    bersedia_ditempatkan VARCHAR(10) NOT NULL,
    penghasilan_yang_diharapkan DECIMAL(12, 2) NOT NULL,
    
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_jenis_kelamin CHECK (jenis_kelamin IN ('Laki-laki', 'Perempuan')),
    CONSTRAINT chk_bersedia_ditempatkan CHECK (bersedia_ditempatkan IN ('Ya', 'Tidak'))
);

-- 3. TABEL PENDIDIKAN TERAKHIR (Child - Nomor 14)
CREATE TABLE pendidikan_terakhir (
    id SERIAL PRIMARY KEY,
    biodata_id INT NOT NULL,
    jenjang_pendidikan VARCHAR(50) NOT NULL, -- Contoh: SMA, D3, S1, S2
    nama_institusi_akademik VARCHAR(150) NOT NULL,
    jurusan VARCHAR(100),
    tahun_lulus SMALLINT NOT NULL, -- Menggunakan SMALLINT pengganti YEAR
    ipk DECIMAL(3, 2),
    
    CONSTRAINT fk_biodata_pendidikan FOREIGN KEY (biodata_id) REFERENCES biodata(id) ON DELETE CASCADE
);

-- 4. TABEL RIWAYAT PELATIHAN (Child - Nomor 15)
CREATE TABLE riwayat_pelatihan (
    id SERIAL PRIMARY KEY,
    biodata_id INT NOT NULL,
    nama_kursus_seminar VARCHAR(150) NOT NULL,
    sertifikat VARCHAR(10) NOT NULL,
    tahun SMALLINT NOT NULL, -- Menggunakan SMALLINT pengganti YEAR
    
    CONSTRAINT fk_biodata_pelatihan FOREIGN KEY (biodata_id) REFERENCES biodata(id) ON DELETE CASCADE,
    CONSTRAINT chk_sertifikat CHECK (sertifikat IN ('Ada', 'Tidak'))
);

-- 5. TABEL RIWAYAT PEKERJAAN (Child - Nomor 16)
CREATE TABLE riwayat_pekerjaan (
    id SERIAL PRIMARY KEY,
    biodata_id INT NOT NULL,
    nama_perusahaan VARCHAR(150) NOT NULL,
    posisi_terakhir VARCHAR(100) NOT NULL,
    pendapatan_terakhir DECIMAL(12, 2),
    tahun VARCHAR(50) NOT NULL, -- Sesuai format form (Contoh: "2020 - 2023")
    
    CONSTRAINT fk_biodata_pekerjaan FOREIGN KEY (biodata_id) REFERENCES biodata(id) ON DELETE CASCADE
);

-- 6. TABEL SKILLS (Child - Nomor 17)
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    biodata_id INT NOT NULL,
    nama_keahlian VARCHAR(100) NOT NULL,
    
    CONSTRAINT fk_biodata_skills FOREIGN KEY (biodata_id) REFERENCES biodata(id) ON DELETE CASCADE
);