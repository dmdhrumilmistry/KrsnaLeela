"""The cast of Krsna Leela's voices, and how the names are said.

Every voice is made by Kokoro-82M (Apache-2.0): a blend of its voice styles
(the h* ones are Indian English / Hindi), then shaped:

    mix      the blend of Kokoro voices (weights sum to 1)
    speed    how fast the voice talks (1 = Kokoro's own pace)
    body     the size of the speaker, in semitones: the recording is played
             faster or slower like a tape, so the pitch AND the formants move
             (a child's small throat is +, a giant's chest is -)
    pitch    a further pitch shift in semitones with the formants kept
             (rubberband), so a voice can rise or fall without turning into
             a chipmunk or a monster
    fx       the treatment (see speak.py FX): room, home, forest, elder,
             think, shimmer, heaven, sky, dark, serpent, hall, cave, water
    gain     loudness against the others (1 = the narrator)

The speaker ids are those of src/audio/casting.js (voiceOf). A thought is the
same voice with '~think' appended: said softer and closer, as if inside.

Kṛṣṇa is a voice of His own at each age: krsna_baby (Gokula, Dāmodara),
krsna (the cowherd boy of Vṛndāvana: warm, playful, sweet, loving) and
krsna_prince (Mathurā and Dvārakā: the same warmth, grown and calm).
"""

# voice id: (mix, speed, body, pitch, fx, gain)
CAST = {
    # The teller: a calm, warm Indian storyteller by the fire.
    'narrator': (dict(hm_psi=0.5, bm_fable=0.3, am_michael=0.2), 0.86, 0.0, -0.4, 'room', 1.0),

    # Kṛṣṇa at three ages.
    'krsna_baby': (dict(hf_alpha=0.4, af_heart=0.25, jf_alpha=0.2, af_jessica=0.15), 0.86, 2.8, 3.4, 'home', 0.95),
    'krsna': (dict(hf_alpha=0.45, af_heart=0.25, jf_alpha=0.1, am_puck=0.2), 0.9, 2.0, 3.8, 'forest', 1.0),
    'krsna_prince': (dict(hm_omega=0.45, am_michael=0.35, bm_fable=0.2), 0.95, 0.0, 0.2, 'room', 1.0),
    # Balarāma: the elder brother, a little lower and bolder; later strong and steady.
    'balarama': (dict(hf_alpha=0.4, bf_alice=0.2, am_puck=0.3, af_kore=0.1), 0.92, 1.6, 3.4, 'forest', 1.0),
    'balarama_prince': (dict(hm_psi=0.5, am_fenrir=0.5), 0.97, -0.3, -0.5, 'room', 1.0),

    # The household of Nanda.
    'yasoda': (dict(hf_beta=0.5, af_heart=0.5), 0.95, 0.0, 0.0, 'home', 1.0),
    'rohini': (dict(hf_alpha=0.5, bf_emma=0.5), 0.94, -0.2, -0.4, 'home', 1.0),
    'nanda': (dict(hm_psi=0.5, bm_lewis=0.25, bm_george=0.25), 0.9, -0.5, -0.8, 'elder', 1.0),

    # The cowherd boys and girls: young, bright, natural.
    'sridama': (dict(hf_alpha=0.4, af_jessica=0.2, am_puck=0.3, af_nova=0.1), 0.88, 1.8, 4.4, 'forest', 1.0),
    'subala': (dict(hf_alpha=0.45, af_sky=0.2, jf_alpha=0.1, am_puck=0.25), 0.92, 2.0, 5.0, 'forest', 0.97),
    'stoka': (dict(hf_alpha=0.4, jf_alpha=0.2, af_nova=0.2, am_puck=0.2), 0.94, 2.6, 5.1, 'forest', 0.95),
    'player_gopa': (dict(hf_alpha=0.45, bf_alice=0.2, am_puck=0.25, af_nova=0.1), 0.92, 1.8, 4.4, 'forest', 1.0),
    'player_gopi': (dict(hf_alpha=0.45, af_heart=0.25, bf_alice=0.2, jf_alpha=0.1), 0.92, 1.6, 2.4, 'forest', 1.0),
    'lalita': (dict(hf_beta=0.4, af_kore=0.2, bf_alice=0.4), 0.9, 0.8, 2.4, 'forest', 1.0),
    'visakha': (dict(hf_alpha=0.5, af_aoede=0.5), 0.94, 0.8, 2.2, 'forest', 1.0),
    'gopi': (dict(af_bella=0.5, hf_alpha=0.5), 0.98, 0.6, 1.0, 'forest', 1.0),
    'radha': (dict(af_heart=0.6, hf_alpha=0.4), 0.92, 0.6, 0.8, 'forest', 0.95),

    # The elders of Vraja.
    'gopi_elder': (dict(hf_beta=0.6, bf_isabella=0.4), 0.87, -0.5, -1.4, 'elder', 1.0),
    'gopa_elder': (dict(hm_omega=0.5, bm_lewis=0.5), 0.9, -0.5, -1.0, 'elder', 1.0),
    'garga': (dict(hm_psi=0.6, bm_lewis=0.4), 0.86, -0.6, -1.4, 'elder', 1.0),
    'brahmana': (dict(hm_psi=0.6, bm_fable=0.4), 0.9, -0.3, -0.6, 'elder', 1.0),

    # Mathurā, Dvārakā and the wide world.
    'akrura': (dict(hm_psi=0.5, bm_fable=0.5), 0.92, 0.0, -0.5, 'room', 1.0),
    'uddhava': (dict(hm_omega=0.5, bm_daniel=0.25, bm_fable=0.25), 0.95, 0.0, 0.0, 'room', 1.0),
    'vasudeva': (dict(hm_omega=0.5, bm_george=0.5), 0.92, -0.2, -0.7, 'room', 1.0),
    'devaki': (dict(hf_beta=0.5, bf_emma=0.5), 0.92, 0.0, 0.0, 'room', 1.0),
    'rukmini': (dict(af_heart=0.5, hf_beta=0.5), 0.94, 0.0, -0.3, 'hall', 1.0),
    'satyabhama': (dict(af_kore=0.5, hf_beta=0.5), 1.0, 0.0, 0.2, 'hall', 1.0),
    'draupadi': (dict(bf_emma=0.5, hf_alpha=0.5), 0.95, 0.0, -0.2, 'hall', 1.0),
    'sudama': (dict(hm_omega=0.5, bm_daniel=0.5), 0.95, 0.0, 0.0, 'room', 1.0),
    'arjuna': (dict(am_michael=0.5, hm_omega=0.5), 1.0, 0.0, -0.3, 'hall', 1.0),
    'king': (dict(bm_george=0.5, hm_psi=0.5), 0.92, -0.3, -0.6, 'hall', 1.0),
    'soldier': (dict(hm_omega=0.6, am_fenrir=0.4), 1.04, -0.2, -0.4, 'hall', 1.0),
    'sisupala': (dict(am_liam=0.5, hm_omega=0.5), 1.0, -0.3, -0.5, 'hall', 1.0),
    'kubja': (dict(hf_alpha=0.5, af_bella=0.5), 0.96, 0.0, 0.0, 'room', 1.0),

    # Sages and the heavens: an airy, shimmering space around them.
    'narada': (dict(bm_fable=0.5, hm_omega=0.5), 1.0, 0.0, 0.5, 'shimmer', 1.0),
    'sukadeva': (dict(hm_omega=0.6, bm_fable=0.4), 0.92, 0.0, 0.0, 'room', 1.0),
    'pariksit': (dict(hm_psi=0.5, bm_george=0.5), 0.92, 0.0, -0.4, 'room', 1.0),
    'brahma': (dict(bm_george=0.4, hm_psi=0.4, am_onyx=0.2), 0.86, -1.0, -1.5, 'heaven', 1.0),
    'indra': (dict(am_fenrir=0.5, hm_psi=0.5), 0.95, -0.4, -1.0, 'heaven', 1.0),
    'demigod': (dict(am_michael=0.5, bm_george=0.5), 0.93, 0.0, -0.3, 'shimmer', 1.0),
    'sky': (dict(hm_psi=0.5, bm_george=0.5), 0.86, -1.0, -1.2, 'sky', 1.0),
    'durga': (dict(hf_beta=0.6, bf_emma=0.4), 0.88, -0.3, -1.0, 'shimmer', 1.0),
    'surabhi': (dict(hf_beta=0.5, bf_isabella=0.5), 0.86, -1.0, -1.4, 'shimmer', 1.0),
    'siva': (dict(hm_psi=0.6, am_onyx=0.4), 0.85, -1.5, -2.0, 'sky', 1.0),
    'naga_wife': (dict(hf_beta=0.6, af_nicole=0.4), 0.9, 0.0, -0.4, 'water', 0.95),
    'jambavan': (dict(bm_lewis=0.5, am_onyx=0.5), 0.85, -2.0, -2.0, 'cave', 1.0),

    # The tyrant and the demons: deep, slow, a dark space around them.
    'kamsa': (dict(am_onyx=0.4, hm_psi=0.3, am_fenrir=0.3), 0.9, -2.0, -1.5, 'dark', 1.05),
    'jarasandha': (dict(am_fenrir=0.5, am_onyx=0.3, hm_psi=0.2), 0.92, -1.5, -1.2, 'dark', 1.05),
    'wrestler': (dict(am_fenrir=0.6, am_onyx=0.4), 0.94, -2.0, -1.5, 'hall', 1.05),
    'demon': (dict(am_onyx=0.5, am_fenrir=0.5), 0.88, -3.0, -2.5, 'dark', 1.05),
    'kaliya': (dict(am_onyx=0.5, hm_psi=0.5), 0.86, -2.5, -2.0, 'serpent', 1.05),
    # Pūtanā: sweet and motherly while she pretends; terrible when she shows herself.
    'putana': (dict(af_bella=0.5, hf_beta=0.5), 0.95, 0.0, 0.0, 'room', 1.0),
}

# A line's feeling (the expr the script gives it) bends the voice a little:
# (speed, semitones, loudness).
MOOD = {
    'smile': (1.02, 0.2, 1.0), 'happy': (1.04, 0.4, 1.05), 'laugh': (1.05, 0.5, 1.05), 'mischief': (1.04, 0.4, 1.0),
    'sad': (0.92, -0.4, 0.88), 'cry': (0.9, -0.3, 0.85), 'worried': (1.03, 0.3, 0.95), 'surprised': (1.05, 0.6, 1.05),
    'angry': (1.04, -0.2, 1.15), 'calm': (0.96, 0.0, 0.95), 'bliss': (0.93, 0.2, 0.92),
}
# Some voices change with the feeling: Pūtanā unmasked, Kaṁsa raging.
MOOD_VOICE = {
    ('putana', 'angry'): (dict(am_onyx=0.4, hf_beta=0.6), 0.9, -3.0, -3.0, 'dark', 1.05),
    ('putana', 'surprised'): (dict(am_onyx=0.4, hf_beta=0.6), 0.9, -3.0, -3.0, 'dark', 1.05),
}

# How the names are said: Indian English, the Sanskrit names as they are said
# in Vraja (IPA for Kokoro). Words with marks that are not here are spelled
# out by speak.py's sanskrit(); English words go to the phonemizer.
LEXICON = {
    'kṛṣṇa': 'kɹˈɪʃnə', 'kṛṣṇas': 'kɹˈɪʃnəz', 'krishna': 'kɹˈɪʃnə',
    'balarāma': 'bˌʌləɹˈɑːmə', 'yaśodā': 'jʌʃˈoːdɑː', 'nanda': 'nˈʌndə', 'rohiṇī': 'ɹˈoːhɪɳiː',
    'sakhā': 'sˈʌkʰɑː', 'sakhī': 'sˈʌkʰiː', 'sakhīs': 'sˈʌkʰiːz', 'sakha': 'sˈʌkʰɑː',
    'gopī': 'ɡˈoːpiː', 'gopīs': 'ɡˈoːpiːz', 'gopa': 'ɡˈoːpə', 'gopas': 'ɡˈoːpəz', 'gopālī': 'ɡoːpˈɑːliː',
    'gopāla': 'ɡoːpˈɑːlə', 'govardhana': 'ɡoːʋˈʌɹdʰən', 'giridhārī': 'ɡɪɹɪdʰˈɑːɹiː',
    'vraja': 'vɹˈʌdʒə', 'gokula': 'ɡˈoːkʊlə', 'vṛndāvana': 'vɹɪndˈɑːʋən', 'mahāvana': 'məhˈɑːʋən',
    'yamunā': 'jˈʌmʊnɑː', 'kālindī': 'kɑːlˈɪndiː', 'mathurā': 'mˈʌtʰʊɹɑː', 'dvārakā': 'dʋˈɑːɹəkɑː',
    'kaṁsa': 'kˈʌnsə', 'pūtanā': 'pˈuːtənɑː', 'kāliya': 'kˈɑːlɪjə', 'akrūra': 'ʌkɹˈuːɹə', 'uddhava': 'ˈʊddʰəʋə',
    'śrīdāmā': 'ʃɹiːdˈɑːmɑː', 'subala': 'sˈʊbələ', 'stoka': 'stˈoːkə', 'rādhā': 'ɹˈɑːdʰɑː', 'rādhārāṇī': 'ɹˈɑːdʰɑːɹˌɑːɳiː',
    'lalitā': 'lˈʌlɪtɑː', 'viśākhā': 'ʋɪʃˈɑːkʰɑː', 'nārada': 'nˈɑːɹədə', 'brahmā': 'bɹˈʌhmɑː', 'śiva': 'ʃˈɪʋə',
    'viṣṇu': 'ʋˈɪʂɳʊ', 'nārāyaṇa': 'nɑːɹˈɑːjəɳə', 'rāma': 'ɹˈɑːmə', 'devakī': 'dˈeːʋəkiː', 'vasudeva': 'ʋəsʊdˈeːʋə',
    'vāsudeva': 'ʋɑːsʊdˈeːʋə', 'rukmiṇī': 'ɹˈʊkmɪɳiː', 'brāhmaṇa': 'bɹˈɑːhməɳə', 'brāhmaṇas': 'bɹˈɑːhməɳəz',
    'bābā': 'bˈɑːbɑː', 'dādā': 'dˈɑːdɑː', 'mā': 'mˈɑː', 'dāū': 'dˈɑːuː', 'dāu': 'dˈɑːuː', 'maiyā': 'mˈʌɪjɑː',
    'nānī': 'nˈɑːniː', 'bhaiyā': 'bʰˈʌɪjɑː', 'kanhā': 'kˈɑːnhɑː', 'lālā': 'lˈɑːlɑː',
    'garuḍa': 'ɡˈʌɹʊɖə', 'indra': 'ˈɪndɹə', 'garga': 'ɡˈʌɹɡə', 'arjuna': 'ˈʌɹdʒʊnə', 'hari': 'hˈʌɹi',
    'kurukṣetra': 'kˌʊɹʊkʃˈeːtɹə', 'hastināpura': 'hˌʌstɪnˈɑːpʊɹə', 'tulasī': 'tˈʊləsiː', 'laḍḍu': 'lˈʌɖɖuː',
    'laḍḍus': 'lˈʌɖɖuːz', 'dāmodara': 'dɑːmˈoːdəɹə', 'mahārāja': 'məhˈɑːɹɑːdʒə', 'oṁ': 'ˈoːm', 'om': 'ˈoːm',
    'jarāsandha': 'dʒəɹˈɑːsəndʰə', 'śiśupāla': 'ʃɪʃʊpˈɑːlə', 'satyabhāmā': 'sʌtjəbʰˈɑːmɑː', 'jāmbavān': 'dʒˈɑːmbəʋɑːn',
    'yogamāyā': 'jˌoːɡəmˈɑːjɑː', 'durgā': 'dˈʊɹɡɑː', 'pāṇḍavas': 'pˈɑːɳɖəʋəz', 'pāṇḍava': 'pˈɑːɳɖəʋə',
    'vīṇā': 'ʋˈiːɳɑː', 'rāsa': 'ɹˈɑːsə', 'līlā': 'lˈiːlɑː', 'leela': 'lˈiːlɑː', 'kadamba': 'kəˈdʌmbə',
    'śrīmad': 'ʃɹˈiːməd', 'bhāgavatam': 'bʰˈɑːɡəʋətəm', 'yogī': 'jˈoːɡiː', 'yogīs': 'jˈoːɡiːz',
    'upananda': 'ˌʊpənˈʌndə', 'sunanda': 'sʊnˈʌndə', 'madhu': 'mˈʌdʰuː', 'madhumaṅgala': 'mˌʌdʰʊmˈʌŋɡələ',
    'ghee': 'ɡˈiː', 'kṛṣṇa’s': 'kɹˈɪʃnəz',
}

# Words without marks that are Sanskrit all the same (said by sanskrit(), or the lexicon).
PLAIN = {'vraja', 'nanda', 'gokula', 'gopa', 'gopas', 'govardhana', 'uddhava', 'subala', 'stoka', 'indra', 'garga', 'vasudeva',
         'arjuna', 'kadamba', 'upananda', 'sunanda', 'madhu', 'hari', 'om', 'sakha', 'leela', 'krishna', 'bhadra', 'ananta',
         'agha', 'baka', 'dhenuka', 'pralamba', 'kesi', 'bhima', 'nakula', 'sahadeva', 'yadu', 'yadus', 'vrishni', 'ugrasena',
         'kubera', 'yama', 'varuna', 'vayu', 'agni', 'surya', 'chandra', 'ganga', 'mandara', 'meru', 'manasa', 'prabha',
         'chandravali', 'candravali', 'candra', 'sudama', 'madhava', 'mukunda', 'damodara', 'yogamaya'}
