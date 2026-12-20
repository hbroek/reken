cat chapter-1.md chapter-2.md chapter-3.md chapter-4.md  chapter-5.md chapter-6.md chapter-7.md chapter-8.md chapter-9.md chapter-10.md chapter-11.md chapter-12.md chapter-13.md chapter-14.md> all-chapters.md
pandoc -o all-chapters.docx -f markdown -t docx all-chapters.md
