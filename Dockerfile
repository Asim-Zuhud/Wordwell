FROM ubuntu:24.04

RUN apt update
RUN apt install -y apache2 php libapache2-mod-php php-mysql

WORKDIR /var/www/html

COPY index.html style.css script.js api.php db.php ./

EXPOSE 80

CMD ["/usr/sbin/apachectl", "-D", "FOREGROUND"]