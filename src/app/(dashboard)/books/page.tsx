import { BookLibrary } from '@/components/books/BookLibrary';

export const metadata = {
    title: 'Sách của tôi | LinguaFlow',
    description: 'Theo dõi hành trình đọc sách và ghi chép của bạn',
};

export default function BooksPage() {
    return <BookLibrary />;
}
