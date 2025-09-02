create database libraryManagementDB;
use libraryManagementDB;

create table books (
	book_id int primary key auto_increment,
    title varchar(75) not null,
    author varchar(75) not null,
    genre varchar(20) not null,
    available boolean default true not null
    );
    
create table borrowers (
	id int primary key auto_increment,
    name varchar(70) not null,
    email varchar(255) not null,
    phoneNumber varchar(15) not null
);

create table borrowed_books (
	id int primary key auto_increment,
    borrower_id int,
    book_id int,
    borrow_date date,
    return_date date,
    
    constraint fk_borrower_id_fk
    foreign key (borrower_id)
    references borrowers(id)
    on update cascade
    on delete cascade,
    
    constraint fk_book_id_fk
    foreign key (book_id)
    references books(book_id)
    on update cascade
    on delete cascade
);
